//! IPC commands for workspace operations.

use crate::ipc::error::IpcError;
use crate::models::{GitInfo, Workspace};
use crate::storage::DbPool;
use crate::workspace::{claude_md, git_info, manager};
use tauri::State;

/// Create a new workspace.
#[tauri::command]
pub async fn create_workspace(
    name: String,
    root_directory: String,
    icon: Option<String>,
    db: State<'_, DbPool>,
) -> Result<Workspace, IpcError> {
    manager::create_workspace(&db, &name, &root_directory, icon.as_deref())
        .map_err(IpcError::Validation)
}

/// List all workspaces.
#[tauri::command]
pub async fn list_workspaces(db: State<'_, DbPool>) -> Result<Vec<Workspace>, IpcError> {
    manager::list_workspaces(&db).map_err(IpcError::Database)
}

/// Get a single workspace by ID.
#[tauri::command]
pub async fn get_workspace(id: String, db: State<'_, DbPool>) -> Result<Workspace, IpcError> {
    manager::get_workspace(&db, &id).map_err(IpcError::Database)
}

/// Update a workspace (partial update).
#[tauri::command]
pub async fn update_workspace(
    id: String,
    name: Option<String>,
    icon: Option<String>,
    sort_order: Option<i64>,
    db: State<'_, DbPool>,
) -> Result<Workspace, IpcError> {
    manager::update_workspace(&db, &id, name.as_deref(), icon.as_deref(), sort_order)
        .map_err(IpcError::Database)
}

/// Delete a workspace.
#[tauri::command]
pub async fn delete_workspace(id: String, db: State<'_, DbPool>) -> Result<(), IpcError> {
    manager::delete_workspace(&db, &id).map_err(IpcError::Database)
}

/// Get Git info for a workspace root directory.
#[tauri::command]
pub async fn get_git_info(workspace_root: String) -> Result<GitInfo, IpcError> {
    git_info::get_git_info(std::path::Path::new(&workspace_root)).map_err(IpcError::from)
}

/// Read CLAUDE.md from a workspace root.
#[tauri::command]
pub async fn read_claude_md(workspace_root: String) -> Result<Option<String>, IpcError> {
    claude_md::read_claude_md(std::path::Path::new(&workspace_root)).map_err(IpcError::from)
}

/// Write CLAUDE.md to a workspace root.
#[tauri::command]
pub async fn write_claude_md(workspace_root: String, content: String) -> Result<(), IpcError> {
    claude_md::write_claude_md(std::path::Path::new(&workspace_root), &content)
        .map_err(IpcError::from)
}
