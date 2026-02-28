//! IPC commands for agent lifecycle and messaging.

use crate::agent::permission_proxy::{PermissionAction, PermissionRule};
use crate::agent::process_manager::{AgentInfo, ProcessManager};
use crate::agent::subprocess::AgentConfig;
use crate::ipc::error::IpcError;
use crate::storage::DbPool;
use std::collections::HashMap;
use std::path::PathBuf;
use tauri::{AppHandle, State};

/// Spawn a new Claude Code agent subprocess.
#[tauri::command]
pub async fn spawn_agent(
    workspace_id: String,
    session_id: String,
    name: String,
    model: String,
    working_directory: String,
    system_prompt: Option<String>,
    env_vars: Option<HashMap<String, String>>,
    max_tokens: Option<u64>,
    manager: State<'_, ProcessManager>,
    app: AppHandle,
    db: State<'_, DbPool>,
) -> Result<AgentInfo, IpcError> {
    let config = AgentConfig {
        workspace_id,
        name,
        model,
        system_prompt,
        working_directory: PathBuf::from(working_directory),
        env_vars: env_vars.unwrap_or_default(),
        mcp_servers: Vec::new(),
        allowed_tools: None,
        max_tokens,
    };
    manager
        .spawn_agent(config, session_id, app, (*db).clone())
        .map_err(IpcError::Validation)
}

/// Terminate a running agent.
#[tauri::command]
pub async fn terminate_agent(
    agent_id: String,
    manager: State<'_, ProcessManager>,
) -> Result<(), IpcError> {
    manager
        .terminate_agent(&agent_id)
        .map_err(IpcError::Validation)
}

/// Pause an agent (buffers subsequent prompts).
#[tauri::command]
pub async fn pause_agent(
    agent_id: String,
    manager: State<'_, ProcessManager>,
) -> Result<(), IpcError> {
    manager
        .pause_agent(&agent_id)
        .map_err(IpcError::Validation)
}

/// Resume a paused agent.
#[tauri::command]
pub async fn resume_agent(
    agent_id: String,
    manager: State<'_, ProcessManager>,
) -> Result<(), IpcError> {
    manager
        .resume_agent(&agent_id)
        .map_err(IpcError::Validation)
}

/// List all running agents with their current status.
#[tauri::command]
pub async fn list_agents(manager: State<'_, ProcessManager>) -> Result<Vec<AgentInfo>, IpcError> {
    Ok(manager.list_agents())
}

/// Get status info for a single agent.
#[tauri::command]
pub async fn get_agent_status(
    agent_id: String,
    manager: State<'_, ProcessManager>,
) -> Result<AgentInfo, IpcError> {
    manager
        .get_agent_status(&agent_id)
        .ok_or_else(|| IpcError::NotFound(format!("Agent {agent_id} not found")))
}

/// Send a user message / prompt to a running agent.
#[tauri::command]
pub async fn send_message(
    agent_id: String,
    message: String,
    manager: State<'_, ProcessManager>,
) -> Result<(), IpcError> {
    manager
        .send_message(&agent_id, &message)
        .map_err(IpcError::Validation)
}

/// Approve or deny a pending permission request.
#[tauri::command]
pub async fn respond_permission(
    agent_id: String,
    request_id: String,
    approved: bool,
    manager: State<'_, ProcessManager>,
) -> Result<(), IpcError> {
    manager
        .respond_permission(&agent_id, &request_id, approved)
        .map_err(IpcError::Validation)
}

/// Set a persistent auto-approve or auto-deny rule for a workspace.
#[tauri::command]
pub async fn set_permission_rule(
    workspace_id: String,
    tool_name: String,
    pattern: Option<String>,
    allow: bool,
    manager: State<'_, ProcessManager>,
) -> Result<(), IpcError> {
    let rule = PermissionRule {
        workspace_id,
        tool_name,
        pattern,
        action: if allow {
            PermissionAction::Allow
        } else {
            PermissionAction::Deny
        },
    };
    manager.set_permission_rule(rule);
    Ok(())
}
