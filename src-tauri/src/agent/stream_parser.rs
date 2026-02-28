//! Stream parser for Claude Code's `--output-format stream-json` output.
//! Handles buffering of partial JSON lines and parsing into typed events.

use serde::{Deserialize, Serialize};
use serde_json::Value;

/// A block of content within an assistant message.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(tag = "type", rename_all = "snake_case")]
pub enum ContentBlock {
    Text { text: String },
    ToolUse { id: String, name: String, input: Value },
    Thinking { thinking: String },
}

/// All event types emitted by the Claude Code stream-json format.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(tag = "type", rename_all = "snake_case")]
pub enum ClaudeEvent {
    /// A message from the assistant.
    AssistantMessage {
        content: Vec<ContentBlock>,
    },
    /// A tool use invocation.
    ToolUse {
        tool_name: String,
        tool_input: Value,
        tool_use_id: String,
    },
    /// The result of a tool invocation.
    ToolResult {
        tool_use_id: String,
        content: String,
        is_error: bool,
    },
    /// A permission request that requires user approval.
    PermissionRequest {
        tool_name: String,
        description: String,
        request_id: String,
    },
    /// A system-level informational message.
    SystemMessage {
        message: String,
    },
    /// An error reported by the agent.
    Error {
        error_type: String,
        message: String,
    },
    /// Token usage update.
    TokenUsage {
        input_tokens: u64,
        output_tokens: u64,
    },
    /// Session start event.
    SessionStart {
        session_id: String,
    },
    /// Session end event.
    SessionEnd {
        reason: String,
    },
}

/// Timestamped wrapper around a parsed event.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TimestampedEvent {
    pub event: ClaudeEvent,
    pub timestamp_ms: i64,
}

/// Stateful stream parser that buffers incomplete lines between reads.
#[derive(Default)]
pub struct StreamParser {
    buffer: String,
}

impl StreamParser {
    /// Create a new parser with an empty buffer.
    pub fn new() -> Self {
        Self::default()
    }

    /// Feed a chunk of bytes from the subprocess stdout into the parser.
    /// Returns a list of successfully parsed events.
    pub fn feed(&mut self, chunk: &str) -> Vec<TimestampedEvent> {
        self.buffer.push_str(chunk);
        let mut events = Vec::new();

        while let Some(newline_pos) = self.buffer.find('\n') {
            let line = self.buffer[..newline_pos].trim().to_string();
            self.buffer.drain(..=newline_pos);

            if line.is_empty() {
                continue;
            }

            match self.parse_line(&line) {
                Ok(event) => events.push(event),
                Err(e) => {
                    log::warn!("Failed to parse stream-json line: {e}. Line: {line}");
                }
            }
        }

        events
    }

    fn parse_line(&self, line: &str) -> Result<TimestampedEvent, serde_json::Error> {
        let event: ClaudeEvent = serde_json::from_str(line)?;
        let timestamp_ms = chrono::Utc::now().timestamp_millis();
        Ok(TimestampedEvent { event, timestamp_ms })
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_parse_session_start() {
        let mut parser = StreamParser::new();
        let events = parser
            .feed(r#"{"type":"session_start","session_id":"abc-123"}"#);
        assert_eq!(events.len(), 1);
        matches!(events[0].event, ClaudeEvent::SessionStart { .. });
    }

    #[test]
    fn test_buffer_partial_line() {
        let mut parser = StreamParser::new();
        let events = parser.feed(r#"{"type":"session_sta"#);
        assert!(events.is_empty());
        let events = parser.feed("rt\",\"session_id\":\"x\"}\n");
        assert_eq!(events.len(), 1);
    }

    #[test]
    fn test_skip_malformed_line() {
        let mut parser = StreamParser::new();
        let events = parser.feed("not json\n{\"type\":\"session_end\",\"reason\":\"done\"}\n");
        assert_eq!(events.len(), 1);
    }
}
