//! Repository for workspace CRUD operations.

use crate::models::Workspace;
use crate::storage::DbPool;
use rusqlite::params;

/// Create a new workspace record.
pub fn create(pool: &DbPool, workspace: &Workspace) -> Result<Workspace, rusqlite::Error> {
    let conn = pool.conn();
    conn.execute(
        "INSERT INTO workspaces (id, name, icon, root_directory, created_at, updated_at, last_opened_at, sort_order)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)",
        params![
            workspace.id,
            workspace.name,
            workspace.icon,
            workspace.root_directory,
            workspace.created_at,
            workspace.updated_at,
            workspace.last_opened_at,
            workspace.sort_order,
        ],
    )?;
    Ok(workspace.clone())
}

/// List all workspaces sorted by last_opened_at DESC, then sort_order.
pub fn list(pool: &DbPool) -> Result<Vec<Workspace>, rusqlite::Error> {
    let conn = pool.conn();
    let mut stmt = conn.prepare(
        "SELECT id, name, icon, root_directory, created_at, updated_at, last_opened_at, sort_order
         FROM workspaces
         ORDER BY last_opened_at DESC NULLS LAST, sort_order ASC NULLS LAST",
    )?;
    let rows = stmt.query_map([], row_to_workspace)?;
    rows.collect()
}

/// Get a single workspace by ID.
pub fn get(pool: &DbPool, id: &str) -> Result<Workspace, rusqlite::Error> {
    let conn = pool.conn();
    conn.query_row(
        "SELECT id, name, icon, root_directory, created_at, updated_at, last_opened_at, sort_order
         FROM workspaces WHERE id = ?1",
        params![id],
        row_to_workspace,
    )
}

/// Partial update — only non-None fields are updated.
pub fn update(
    pool: &DbPool,
    id: &str,
    name: Option<&str>,
    icon: Option<&str>,
    sort_order: Option<i64>,
) -> Result<Workspace, rusqlite::Error> {
    let conn = pool.conn();
    let now = chrono::Utc::now().timestamp();

    if let Some(n) = name {
        conn.execute(
            "UPDATE workspaces SET name = ?1, updated_at = ?2 WHERE id = ?3",
            params![n, now, id],
        )?;
    }
    if let Some(i) = icon {
        conn.execute(
            "UPDATE workspaces SET icon = ?1, updated_at = ?2 WHERE id = ?3",
            params![i, now, id],
        )?;
    }
    if let Some(s) = sort_order {
        conn.execute(
            "UPDATE workspaces SET sort_order = ?1, updated_at = ?2 WHERE id = ?3",
            params![s, now, id],
        )?;
    }

    conn.query_row(
        "SELECT id, name, icon, root_directory, created_at, updated_at, last_opened_at, sort_order
         FROM workspaces WHERE id = ?1",
        params![id],
        row_to_workspace,
    )
}

/// Delete a workspace by ID (cascades via FK).
pub fn delete(pool: &DbPool, id: &str) -> Result<(), rusqlite::Error> {
    let conn = pool.conn();
    conn.execute("DELETE FROM workspaces WHERE id = ?1", params![id])?;
    Ok(())
}

/// Update the last_opened_at timestamp.
pub fn update_last_opened(pool: &DbPool, id: &str) -> Result<(), rusqlite::Error> {
    let conn = pool.conn();
    let now = chrono::Utc::now().timestamp();
    conn.execute(
        "UPDATE workspaces SET last_opened_at = ?1, updated_at = ?2 WHERE id = ?3",
        params![now, now, id],
    )?;
    Ok(())
}

fn row_to_workspace(row: &rusqlite::Row) -> Result<Workspace, rusqlite::Error> {
    Ok(Workspace {
        id: row.get(0)?,
        name: row.get(1)?,
        icon: row.get(2)?,
        root_directory: row.get(3)?,
        created_at: row.get(4)?,
        updated_at: row.get(5)?,
        last_opened_at: row.get(6)?,
        sort_order: row.get(7)?,
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::storage::test_pool;

    fn sample_workspace(id: &str) -> Workspace {
        Workspace {
            id: id.to_string(),
            name: "Test Workspace".to_string(),
            icon: Some("rocket".to_string()),
            root_directory: "/tmp/test".to_string(),
            created_at: 1000,
            updated_at: 1000,
            last_opened_at: None,
            sort_order: Some(0),
        }
    }

    #[test]
    fn test_create_and_get() {
        let pool = test_pool();
        let ws = sample_workspace("ws-1");
        create(&pool, &ws).unwrap();
        let fetched = get(&pool, "ws-1").unwrap();
        assert_eq!(fetched.name, "Test Workspace");
        assert_eq!(fetched.root_directory, "/tmp/test");
    }

    #[test]
    fn test_list() {
        let pool = test_pool();
        create(&pool, &sample_workspace("ws-a")).unwrap();
        create(&pool, &sample_workspace("ws-b")).unwrap();
        let all = list(&pool).unwrap();
        assert_eq!(all.len(), 2);
    }

    #[test]
    fn test_update_partial() {
        let pool = test_pool();
        create(&pool, &sample_workspace("ws-u")).unwrap();
        let updated = update(&pool, "ws-u", Some("New Name"), None, None).unwrap();
        assert_eq!(updated.name, "New Name");
        assert_eq!(updated.icon, Some("rocket".to_string()));
    }

    #[test]
    fn test_delete() {
        let pool = test_pool();
        create(&pool, &sample_workspace("ws-d")).unwrap();
        delete(&pool, "ws-d").unwrap();
        let result = get(&pool, "ws-d");
        assert!(result.is_err());
    }

    #[test]
    fn test_update_last_opened() {
        let pool = test_pool();
        create(&pool, &sample_workspace("ws-lo")).unwrap();
        update_last_opened(&pool, "ws-lo").unwrap();
        let fetched = get(&pool, "ws-lo").unwrap();
        assert!(fetched.last_opened_at.is_some());
    }
}
