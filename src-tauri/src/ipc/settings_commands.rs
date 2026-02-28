//! IPC commands for application settings.

use crate::ipc::error::IpcError;
use crate::storage::{settings_repo, DbPool};
use std::collections::HashMap;
use tauri::State;

/// Get a single setting value.
#[tauri::command]
pub async fn get_setting(
    namespace: String,
    key: String,
    db: State<'_, DbPool>,
) -> Result<Option<String>, IpcError> {
    settings_repo::get(&db, &namespace, &key).map_err(IpcError::from)
}

/// Set a setting value (upsert).
#[tauri::command]
pub async fn set_setting(
    namespace: String,
    key: String,
    value: String,
    db: State<'_, DbPool>,
) -> Result<(), IpcError> {
    settings_repo::set(&db, &namespace, &key, &value).map_err(IpcError::from)
}

/// Get all settings in a namespace.
#[tauri::command]
pub async fn get_all_settings(
    namespace: String,
    db: State<'_, DbPool>,
) -> Result<HashMap<String, String>, IpcError> {
    settings_repo::get_all(&db, &namespace).map_err(IpcError::from)
}
