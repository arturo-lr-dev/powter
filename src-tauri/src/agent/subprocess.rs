//! Subprocess management for a single Claude Code CLI process.
//! Handles stdin/stdout/stderr pipes and message queuing.

use crate::agent::stream_parser::{StreamParser, TimestampedEvent};
use std::collections::HashMap;
use std::io::{BufRead, BufReader, Write};
use std::path::PathBuf;
use std::process::{Child, ChildStdin, ChildStdout, Command, Stdio};
use std::sync::{Arc, Mutex};
use std::thread;

/// Configuration for spawning a Claude Code subprocess.
#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct AgentConfig {
    pub workspace_id: String,
    pub name: String,
    pub model: String,
    pub system_prompt: Option<String>,
    pub working_directory: PathBuf,
    pub env_vars: HashMap<String, String>,
    pub mcp_servers: Vec<serde_json::Value>,
    pub allowed_tools: Option<Vec<String>>,
    pub max_tokens: Option<u64>,
}

/// A running Claude Code subprocess with active stdio pipes.
pub struct ClaudeSubprocess {
    pub config: AgentConfig,
    child: Arc<Mutex<Child>>,
    stdin: Arc<Mutex<ChildStdin>>,
    pub pid: u32,
    first_message_sent: bool,
}

impl ClaudeSubprocess {
    /// Spawn a new Claude Code subprocess for the given config.
    ///
    /// Emits parsed stream events via the provided callback.
    pub fn spawn<F>(config: AgentConfig, on_event: F) -> Result<Self, std::io::Error>
    where
        F: Fn(TimestampedEvent) + Send + 'static,
    {
        let mut cmd = Command::new("claude");
        cmd.arg("--output-format").arg("stream-json");
        cmd.arg("--model").arg(&config.model);

        // Layer 1 isolation: set working directory
        cmd.current_dir(&config.working_directory);

        // Inject workspace env vars
        for (k, v) in &config.env_vars {
            cmd.env(k, v);
        }

        // Set CLAUDE_CODE_DIRECTORY
        cmd.env("CLAUDE_CODE_DIRECTORY", &config.working_directory);

        cmd.stdin(Stdio::piped());
        cmd.stdout(Stdio::piped());
        cmd.stderr(Stdio::piped());

        let mut child = cmd.spawn()?;
        let pid = child.id();

        let stdin = child
            .stdin
            .take()
            .ok_or_else(|| std::io::Error::other("failed to open stdin"))?;
        let stdout: ChildStdout = child
            .stdout
            .take()
            .ok_or_else(|| std::io::Error::other("failed to open stdout"))?;
        let stderr = child
            .stderr
            .take()
            .ok_or_else(|| std::io::Error::other("failed to open stderr"))?;

        // Spawn stdout reader thread
        thread::spawn(move || {
            let reader = BufReader::new(stdout);
            let mut parser = StreamParser::new();
            for line in reader.lines() {
                match line {
                    Ok(l) => {
                        let events = parser.feed(&format!("{l}\n"));
                        for event in events {
                            on_event(event);
                        }
                    }
                    Err(e) => {
                        log::error!("Subprocess stdout read error: {e}");
                        break;
                    }
                }
            }
        });

        // Spawn stderr reader thread — log only
        thread::spawn(move || {
            let reader = BufReader::new(stderr);
            for line in reader.lines() {
                match line {
                    Ok(l) => log::warn!("Claude Code stderr: {l}"),
                    Err(_) => break,
                }
            }
        });

        let child_arc = Arc::new(Mutex::new(child));
        let stdin_arc = Arc::new(Mutex::new(stdin));

        Ok(ClaudeSubprocess {
            config,
            child: child_arc,
            stdin: stdin_arc,
            pid,
            first_message_sent: false,
        })
    }

    /// Write a user prompt to the agent's stdin.
    ///
    /// On the first message, the system prompt is included (Layer 3 isolation).
    pub fn send_message(&mut self, user_message: &str) -> Result<(), std::io::Error> {
        let payload = if !self.first_message_sent {
            self.first_message_sent = true;
            let mut msg = serde_json::json!({
                "type": "user_message",
                "content": user_message,
            });
            if let Some(ref sp) = self.config.system_prompt {
                msg["system_prompt"] = serde_json::Value::String(sp.clone());
            }
            serde_json::to_string(&msg).unwrap_or_default()
        } else {
            serde_json::to_string(&serde_json::json!({
                "type": "user_message",
                "content": user_message,
            }))
            .unwrap_or_default()
        };

        let mut stdin = self.stdin.lock().expect("stdin mutex poisoned");
        stdin.write_all(payload.as_bytes())?;
        stdin.write_all(b"\n")?;
        stdin.flush()?;
        Ok(())
    }

    /// Respond to a permission request.
    pub fn send_permission_response(
        &mut self,
        request_id: &str,
        approved: bool,
    ) -> Result<(), std::io::Error> {
        let payload = serde_json::to_string(&serde_json::json!({
            "type": "permission_response",
            "request_id": request_id,
            "approved": approved,
        }))
        .unwrap_or_default();

        let mut stdin = self.stdin.lock().expect("stdin mutex poisoned");
        stdin.write_all(payload.as_bytes())?;
        stdin.write_all(b"\n")?;
        stdin.flush()?;
        Ok(())
    }

    /// Gracefully terminate the subprocess (SIGTERM).
    pub fn terminate(&self) {
        if let Ok(mut child) = self.child.lock() {
            let _ = child.kill();
        }
    }

    /// Check if the subprocess is still alive.
    pub fn is_alive(&self) -> bool {
        if let Ok(mut child) = self.child.lock() {
            match child.try_wait() {
                Ok(None) => true,
                _ => false,
            }
        } else {
            false
        }
    }
}
