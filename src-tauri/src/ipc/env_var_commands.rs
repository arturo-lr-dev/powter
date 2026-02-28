//! IPC commands for encrypted workspace environment variables.

use crate::ipc::error::IpcError;
use crate::storage::DbPool;
use crate::workspace::env_vars::{self, EncryptionKey};
use std::collections::HashMap;
use tauri::State;

/// Set an encrypted environment variable for a workspace.
#[tauri::command]
pub async fn set_env_var(
    workspace_id: String,
    key: String,
    value: String,
    db: State<'_, DbPool>,
    enc_key: State<'_, EncryptionKey>,
) -> Result<(), IpcError> {
    env_vars::set_env_var(&db, &workspace_id, &key, &value, &enc_key).map_err(IpcError::Encryption)
}

/// Get all decrypted environment variables for a workspace.
#[tauri::command]
pub async fn get_env_vars(
    workspace_id: String,
    db: State<'_, DbPool>,
    enc_key: State<'_, EncryptionKey>,
) -> Result<HashMap<String, String>, IpcError> {
    env_vars::get_env_vars(&db, &workspace_id, &enc_key).map_err(IpcError::Encryption)
}

/// Delete an environment variable for a workspace.
#[tauri::command]
pub async fn delete_env_var(
    workspace_id: String,
    key: String,
    db: State<'_, DbPool>,
) -> Result<(), IpcError> {
    env_vars::delete_env_var(&db, &workspace_id, &key).map_err(IpcError::Encryption)
}
