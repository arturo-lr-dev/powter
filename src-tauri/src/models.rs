//! Shared data models used across storage, workspace, and IPC layers.

use serde::{Deserialize, Serialize};

/// Represents a workspace — a project directory tracked by POWTER.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Workspace {
    pub id: String,
    pub name: String,
    pub icon: Option<String>,
    pub root_directory: String,
    pub created_at: i64,
    pub updated_at: i64,
    pub last_opened_at: Option<i64>,
    pub sort_order: Option<i64>,
}

/// Represents an agent session within a workspace.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Session {
    pub id: String,
    pub workspace_id: String,
    pub agent_name: Option<String>,
    pub model: Option<String>,
    pub started_at: i64,
    pub ended_at: Option<i64>,
    pub status: String,
    pub token_usage_input: i64,
    pub token_usage_output: i64,
}

/// Represents a content block within a session (prompt, response, command, etc.).
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Block {
    pub id: String,
    pub session_id: String,
    pub block_type: String,
    pub content: String,
    pub metadata: Option<String>,
    pub created_at: i64,
    pub sort_order: i64,
    pub is_pinned: bool,
    pub is_collapsed: bool,
}

/// Paginated response for blocks with cursor-based pagination.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BlockPage {
    pub blocks: Vec<Block>,
    pub next_cursor: Option<String>,
}

/// Represents a notification for the user.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Notification {
    pub id: String,
    pub workspace_id: Option<String>,
    pub session_id: Option<String>,
    pub category: String,
    pub priority: String,
    pub title: String,
    pub body: Option<String>,
    pub is_read: bool,
    pub created_at: i64,
    pub action_type: Option<String>,
    pub action_payload: Option<String>,
}

/// Git repository information for a workspace directory.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct GitInfo {
    pub branch: Option<String>,
    pub is_dirty: bool,
    pub remote: Option<String>,
}
