//! IPC commands for notification operations.

use crate::ipc::error::IpcError;
use crate::models::Notification;
use crate::storage::{notification_repo, DbPool};
use tauri::State;

/// List notifications for a workspace, optionally filtering to unread only.
#[tauri::command]
pub async fn list_notifications(
    workspace_id: String,
    unread_only: Option<bool>,
    db: State<'_, DbPool>,
) -> Result<Vec<Notification>, IpcError> {
    notification_repo::list_by_workspace(&db, &workspace_id, unread_only.unwrap_or(false))
        .map_err(IpcError::from)
}

/// Mark a single notification as read.
#[tauri::command]
pub async fn mark_notification_read(id: String, db: State<'_, DbPool>) -> Result<(), IpcError> {
    notification_repo::mark_read(&db, &id).map_err(IpcError::from)
}

/// Clear all notifications for a workspace.
#[tauri::command]
pub async fn clear_notifications(
    workspace_id: String,
    db: State<'_, DbPool>,
) -> Result<(), IpcError> {
    notification_repo::clear(&db, &workspace_id).map_err(IpcError::from)
}
