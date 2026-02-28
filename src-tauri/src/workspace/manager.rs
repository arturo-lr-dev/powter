//! Workspace manager — high-level operations for creating, listing, and switching workspaces.

use crate::models::Workspace;
use crate::storage::{workspace_repo, DbPool};
use std::sync::{Arc, Mutex};

/// Tracks which workspace is currently active.
pub struct ActiveWorkspace {
    inner: Arc<Mutex<Option<String>>>,
}

impl ActiveWorkspace {
    /// Create a new ActiveWorkspace with no workspace selected.
    pub fn new() -> Self {
        Self {
            inner: Arc::new(Mutex::new(None)),
        }
    }

    /// Get the currently active workspace ID.
    pub fn get(&self) -> Option<String> {
        self.inner.lock().expect("mutex poisoned").clone()
    }

    /// Set the currently active workspace ID.
    pub fn set(&self, id: Option<String>) {
        *self.inner.lock().expect("mutex poisoned") = id;
    }
}

impl Default for ActiveWorkspace {
    fn default() -> Self {
        Self::new()
    }
}

/// Create a new workspace. Validates that the root directory exists.
pub fn create_workspace(
    pool: &DbPool,
    name: &str,
    root_directory: &str,
    icon: Option<&str>,
) -> Result<Workspace, String> {
    let root = std::path::Path::new(root_directory);
    if !root.exists() {
        return Err(format!("Root directory does not exist: {}", root_directory));
    }

    let now = chrono::Utc::now().timestamp();
    let workspace = Workspace {
        id: uuid::Uuid::new_v4().to_string(),
        name: name.to_string(),
        icon: icon.map(|s| s.to_string()),
        root_directory: root_directory.to_string(),
        created_at: now,
        updated_at: now,
        last_opened_at: None,
        sort_order: None,
    };

    workspace_repo::create(pool, &workspace).map_err(|e| e.to_string())
}

/// List all workspaces.
pub fn list_workspaces(pool: &DbPool) -> Result<Vec<Workspace>, String> {
    workspace_repo::list(pool).map_err(|e| e.to_string())
}

/// Get a workspace by ID.
pub fn get_workspace(pool: &DbPool, id: &str) -> Result<Workspace, String> {
    workspace_repo::get(pool, id).map_err(|e| e.to_string())
}

/// Partially update a workspace.
pub fn update_workspace(
    pool: &DbPool,
    id: &str,
    name: Option<&str>,
    icon: Option<&str>,
    sort_order: Option<i64>,
) -> Result<Workspace, String> {
    workspace_repo::update(pool, id, name, icon, sort_order).map_err(|e| e.to_string())
}

/// Delete a workspace.
pub fn delete_workspace(pool: &DbPool, id: &str) -> Result<(), String> {
    workspace_repo::delete(pool, id).map_err(|e| e.to_string())
}

/// Set the active workspace: update last_opened timestamp and track in state.
pub fn set_active_workspace(
    pool: &DbPool,
    active: &ActiveWorkspace,
    id: &str,
) -> Result<Workspace, String> {
    workspace_repo::update_last_opened(pool, id).map_err(|e| e.to_string())?;
    active.set(Some(id.to_string()));
    workspace_repo::get(pool, id).map_err(|e| e.to_string())
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::storage::test_pool;

    #[test]
    fn test_create_workspace_validates_directory() {
        let pool = test_pool();
        let result = create_workspace(&pool, "test", "/nonexistent/path/xyz", None);
        assert!(result.is_err());
        assert!(result.unwrap_err().contains("does not exist"));
    }

    #[test]
    fn test_create_and_list_workspaces() {
        let pool = test_pool();
        create_workspace(&pool, "ws1", "/tmp", None).unwrap();
        create_workspace(&pool, "ws2", "/tmp", Some("star")).unwrap();
        let all = list_workspaces(&pool).unwrap();
        assert_eq!(all.len(), 2);
    }

    #[test]
    fn test_set_active_workspace() {
        let pool = test_pool();
        let ws = create_workspace(&pool, "active-test", "/tmp", None).unwrap();
        let active = ActiveWorkspace::new();
        assert!(active.get().is_none());
        set_active_workspace(&pool, &active, &ws.id).unwrap();
        assert_eq!(active.get(), Some(ws.id.clone()));
        let fetched = get_workspace(&pool, &ws.id).unwrap();
        assert!(fetched.last_opened_at.is_some());
    }
}
