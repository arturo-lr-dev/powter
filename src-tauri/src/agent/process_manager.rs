//! Process manager: owns the collection of active Claude Code subprocesses
//! and provides the lifecycle API (spawn, terminate, pause, resume, list).

use crate::agent::permission_proxy::{PermissionAction, PermissionProxy, PermissionRule};
use crate::agent::subprocess::{AgentConfig, ClaudeSubprocess};
use crate::agent::stream_parser::ClaudeEvent;
use crate::models::{Block, Notification};
use crate::storage::DbPool;
use std::collections::HashMap;
use std::sync::{Arc, Mutex};
use tauri::{AppHandle, Emitter};
use uuid::Uuid;

/// Runtime status of an agent.
#[derive(Debug, Clone, serde::Serialize, serde::Deserialize, PartialEq, Eq)]
#[serde(rename_all = "snake_case")]
pub enum AgentStatus {
    Idle,
    Running,
    WaitingPermission,
    Complete,
    Error,
    Paused,
}

/// Summary information returned to the frontend about an agent.
#[derive(Debug, Clone, serde::Serialize)]
pub struct AgentInfo {
    pub id: String,
    pub workspace_id: String,
    pub session_id: String,
    pub name: String,
    pub model: String,
    pub status: AgentStatus,
    pub current_action: Option<String>,
    pub pid: u32,
    pub token_input: u64,
    pub token_output: u64,
}

/// Internal agent entry tracked by the manager.
struct AgentEntry {
    info: AgentInfo,
    subprocess: ClaudeSubprocess,
    paused_input: Vec<String>,
}

/// Thread-safe manager for all running agents.
#[derive(Clone, Default)]
pub struct ProcessManager {
    agents: Arc<Mutex<HashMap<String, AgentEntry>>>,
    permission_proxy: PermissionProxy,
    /// Maximum simultaneous agents (default 5).
    max_concurrent: usize,
}

impl ProcessManager {
    /// Create a new manager with a configurable concurrency limit.
    pub fn new(max_concurrent: usize) -> Self {
        Self {
            agents: Arc::new(Mutex::new(HashMap::new())),
            permission_proxy: PermissionProxy::new(),
            max_concurrent,
        }
    }

    /// Spawn a new agent process and register it.
    pub fn spawn_agent(
        &self,
        config: AgentConfig,
        session_id: String,
        app: AppHandle,
        db: DbPool,
    ) -> Result<AgentInfo, String> {
        let agents = self.agents.lock().unwrap();
        if agents.len() >= self.max_concurrent {
            return Err(format!(
                "Maximum concurrent agents ({}) reached",
                self.max_concurrent
            ));
        }
        drop(agents);

        let agent_id = Uuid::new_v4().to_string();
        let agent_id_clone = agent_id.clone();
        let app_clone = app.clone();
        let db_clone = db.clone();
        let workspace_id = config.workspace_id.clone();
        let session_id_clone = session_id.clone();
        let proxy = self.permission_proxy.clone();

        let subprocess = ClaudeSubprocess::spawn(config.clone(), move |ts_event| {
            let aid = agent_id_clone.clone();
            let sid = session_id_clone.clone();
            let wid = workspace_id.clone();

            match &ts_event.event {
                ClaudeEvent::AssistantMessage { content } => {
                    // Emit block created event to frontend
                    let _ = app_clone.emit(
                        "agent:message",
                        serde_json::json!({
                            "agent_id": aid,
                            "session_id": sid,
                            "content": content,
                            "timestamp_ms": ts_event.timestamp_ms,
                        }),
                    );
                }
                ClaudeEvent::ToolUse { tool_name, tool_input, tool_use_id } => {
                    let _ = app_clone.emit(
                        "agent:message",
                        serde_json::json!({
                            "agent_id": aid,
                            "session_id": sid,
                            "block_type": "tool_use",
                            "tool_name": tool_name,
                            "tool_input": tool_input,
                            "tool_use_id": tool_use_id,
                            "timestamp_ms": ts_event.timestamp_ms,
                        }),
                    );
                }
                ClaudeEvent::PermissionRequest { tool_name, description, request_id } => {
                    // Check auto-approve rules first
                    if let Some(approved) =
                        proxy.check_rules(&wid, tool_name, description)
                    {
                        log::info!(
                            "Auto-resolving permission {} for tool {} approved={}",
                            request_id,
                            tool_name,
                            approved
                        );
                    } else {
                        // Queue for user
                        proxy.add_pending(crate::agent::permission_proxy::PendingPermission {
                            request_id: request_id.clone(),
                            agent_id: aid.clone(),
                            tool_name: tool_name.clone(),
                            description: description.clone(),
                            created_at_ms: ts_event.timestamp_ms,
                        });
                        let _ = app_clone.emit(
                            "agent:permission-request",
                            serde_json::json!({
                                "agent_id": aid,
                                "request_id": request_id,
                                "tool_name": tool_name,
                                "description": description,
                            }),
                        );
                        let _ = app_clone.emit(
                            "agent:status-change",
                            serde_json::json!({
                                "agent_id": aid,
                                "status": "waiting_permission",
                            }),
                        );
                    }
                }
                ClaudeEvent::TokenUsage { input_tokens, output_tokens } => {
                    let _ = app_clone.emit(
                        "agent:token-update",
                        serde_json::json!({
                            "agent_id": aid,
                            "input_tokens": input_tokens,
                            "output_tokens": output_tokens,
                        }),
                    );
                }
                ClaudeEvent::Error { error_type, message } => {
                    let _ = app_clone.emit(
                        "agent:error",
                        serde_json::json!({
                            "agent_id": aid,
                            "error_type": error_type,
                            "message": message,
                        }),
                    );
                    let _ = app_clone.emit(
                        "agent:status-change",
                        serde_json::json!({ "agent_id": aid, "status": "error" }),
                    );
                }
                ClaudeEvent::SessionEnd { reason } => {
                    let _ = app_clone.emit(
                        "agent:status-change",
                        serde_json::json!({ "agent_id": aid, "status": "complete", "reason": reason }),
                    );
                }
                _ => {}
            }
        })
        .map_err(|e| e.to_string())?;

        let pid = subprocess.pid;
        let info = AgentInfo {
            id: agent_id.clone(),
            workspace_id: config.workspace_id.clone(),
            session_id,
            name: config.name.clone(),
            model: config.model.clone(),
            status: AgentStatus::Idle,
            current_action: None,
            pid,
            token_input: 0,
            token_output: 0,
        };

        let entry = AgentEntry {
            info: info.clone(),
            subprocess,
            paused_input: Vec::new(),
        };

        self.agents.lock().unwrap().insert(agent_id.clone(), entry);

        let _ = app.emit(
            "agent:status-change",
            serde_json::json!({ "agent_id": agent_id, "status": "idle" }),
        );

        Ok(info)
    }

    /// Send a user message to an agent.
    pub fn send_message(&self, agent_id: &str, message: &str) -> Result<(), String> {
        let mut agents = self.agents.lock().unwrap();
        let entry = agents.get_mut(agent_id).ok_or("Agent not found")?;
        if matches!(entry.info.status, AgentStatus::Paused) {
            entry.paused_input.push(message.to_string());
            return Ok(());
        }
        entry.subprocess.send_message(message).map_err(|e| e.to_string())
    }

    /// Terminate an agent (SIGKILL).
    pub fn terminate_agent(&self, agent_id: &str) -> Result<(), String> {
        let mut agents = self.agents.lock().unwrap();
        let entry = agents.remove(agent_id).ok_or("Agent not found")?;
        entry.subprocess.terminate();
        Ok(())
    }

    /// Pause an agent (buffer subsequent prompts until resumed).
    pub fn pause_agent(&self, agent_id: &str) -> Result<(), String> {
        let mut agents = self.agents.lock().unwrap();
        let entry = agents.get_mut(agent_id).ok_or("Agent not found")?;
        entry.info.status = AgentStatus::Paused;
        Ok(())
    }

    /// Resume a paused agent and flush buffered prompts.
    pub fn resume_agent(&self, agent_id: &str) -> Result<(), String> {
        let mut agents = self.agents.lock().unwrap();
        let entry = agents.get_mut(agent_id).ok_or("Agent not found")?;
        entry.info.status = AgentStatus::Running;
        let buffered: Vec<String> = entry.paused_input.drain(..).collect();
        for msg in buffered {
            entry.subprocess.send_message(&msg).map_err(|e| e.to_string())?;
        }
        Ok(())
    }

    /// Respond to a pending permission request.
    pub fn respond_permission(
        &self,
        agent_id: &str,
        request_id: &str,
        approved: bool,
    ) -> Result<(), String> {
        let mut agents = self.agents.lock().unwrap();
        let entry = agents.get_mut(agent_id).ok_or("Agent not found")?;
        entry
            .subprocess
            .send_permission_response(request_id, approved)
            .map_err(|e| e.to_string())?;
        self.permission_proxy.resolve(request_id, approved);
        Ok(())
    }

    /// Add a persistent permission rule for a workspace.
    pub fn set_permission_rule(&self, rule: PermissionRule) {
        self.permission_proxy.add_rule(rule);
    }

    /// Return info for all running agents.
    pub fn list_agents(&self) -> Vec<AgentInfo> {
        let agents = self.agents.lock().unwrap();
        agents.values().map(|e| e.info.clone()).collect()
    }

    /// Return info for a single agent.
    pub fn get_agent_status(&self, agent_id: &str) -> Option<AgentInfo> {
        let agents = self.agents.lock().unwrap();
        agents.get(agent_id).map(|e| e.info.clone())
    }
}
