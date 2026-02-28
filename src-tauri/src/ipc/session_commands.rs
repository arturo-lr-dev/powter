//! IPC commands for session and block operations.

use crate::ipc::error::IpcError;
use crate::models::{Block, BlockPage, Session};
use crate::storage::{block_repo, session_repo, DbPool};
use tauri::State;

/// List all sessions for a workspace.
#[tauri::command]
pub async fn list_sessions(
    workspace_id: String,
    db: State<'_, DbPool>,
) -> Result<Vec<Session>, IpcError> {
    session_repo::list_by_workspace(&db, &workspace_id).map_err(IpcError::from)
}

/// Get a single session by ID.
#[tauri::command]
pub async fn get_session(id: String, db: State<'_, DbPool>) -> Result<Session, IpcError> {
    session_repo::get(&db, &id).map_err(IpcError::from)
}

/// Get blocks for a session with cursor-based pagination.
#[tauri::command]
pub async fn get_session_blocks(
    session_id: String,
    cursor: Option<String>,
    limit: Option<u32>,
    db: State<'_, DbPool>,
) -> Result<BlockPage, IpcError> {
    let lim = limit.unwrap_or(50);
    block_repo::list_by_session(&db, &session_id, cursor.as_deref(), lim).map_err(IpcError::from)
}

/// Full-text search blocks within a session.
#[tauri::command]
pub async fn search_blocks(
    session_id: String,
    query: String,
    db: State<'_, DbPool>,
) -> Result<Vec<Block>, IpcError> {
    block_repo::search(&db, &session_id, &query).map_err(IpcError::from)
}

/// Pin or unpin a block.
#[tauri::command]
pub async fn pin_block(id: String, pinned: bool, db: State<'_, DbPool>) -> Result<(), IpcError> {
    block_repo::update_pinned(&db, &id, pinned).map_err(IpcError::from)
}

/// Collapse or expand a block.
#[tauri::command]
pub async fn collapse_block(
    id: String,
    collapsed: bool,
    db: State<'_, DbPool>,
) -> Result<(), IpcError> {
    block_repo::update_collapsed(&db, &id, collapsed).map_err(IpcError::from)
}
