//! Repository for notification CRUD operations.

use crate::models::Notification;
use crate::storage::DbPool;
use rusqlite::params;

/// Create a new notification record.
pub fn create(pool: &DbPool, notif: &Notification) -> Result<Notification, rusqlite::Error> {
    let conn = pool.conn();
    conn.execute(
        "INSERT INTO notifications (id, workspace_id, session_id, category, priority, title, body, is_read, created_at, action_type, action_payload)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11)",
        params![
            notif.id,
            notif.workspace_id,
            notif.session_id,
            notif.category,
            notif.priority,
            notif.title,
            notif.body,
            notif.is_read as i32,
            notif.created_at,
            notif.action_type,
            notif.action_payload,
        ],
    )?;
    Ok(notif.clone())
}

/// List notifications for a workspace, optionally filtered to unread only.
pub fn list_by_workspace(
    pool: &DbPool,
    workspace_id: &str,
    unread_only: bool,
) -> Result<Vec<Notification>, rusqlite::Error> {
    let conn = pool.conn();
    if unread_only {
        let mut stmt = conn.prepare(
            "SELECT id, workspace_id, session_id, category, priority, title, body, is_read, created_at, action_type, action_payload
             FROM notifications WHERE workspace_id = ?1 AND is_read = 0
             ORDER BY created_at DESC",
        )?;
        let rows = stmt.query_map(params![workspace_id], row_to_notification)?;
        rows.collect()
    } else {
        let mut stmt = conn.prepare(
            "SELECT id, workspace_id, session_id, category, priority, title, body, is_read, created_at, action_type, action_payload
             FROM notifications WHERE workspace_id = ?1
             ORDER BY created_at DESC",
        )?;
        let rows = stmt.query_map(params![workspace_id], row_to_notification)?;
        rows.collect()
    }
}

/// Mark a single notification as read.
pub fn mark_read(pool: &DbPool, id: &str) -> Result<(), rusqlite::Error> {
    let conn = pool.conn();
    conn.execute(
        "UPDATE notifications SET is_read = 1 WHERE id = ?1",
        params![id],
    )?;
    Ok(())
}

/// Mark all notifications for a workspace as read.
pub fn mark_all_read(pool: &DbPool, workspace_id: &str) -> Result<(), rusqlite::Error> {
    let conn = pool.conn();
    conn.execute(
        "UPDATE notifications SET is_read = 1 WHERE workspace_id = ?1",
        params![workspace_id],
    )?;
    Ok(())
}

/// Clear (delete) all notifications for a workspace.
pub fn clear(pool: &DbPool, workspace_id: &str) -> Result<(), rusqlite::Error> {
    let conn = pool.conn();
    conn.execute(
        "DELETE FROM notifications WHERE workspace_id = ?1",
        params![workspace_id],
    )?;
    Ok(())
}

fn row_to_notification(row: &rusqlite::Row) -> Result<Notification, rusqlite::Error> {
    Ok(Notification {
        id: row.get(0)?,
        workspace_id: row.get(1)?,
        session_id: row.get(2)?,
        category: row.get(3)?,
        priority: row.get(4)?,
        title: row.get(5)?,
        body: row.get(6)?,
        is_read: row.get::<_, i32>(7)? != 0,
        created_at: row.get(8)?,
        action_type: row.get(9)?,
        action_payload: row.get(10)?,
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::models::Workspace;
    use crate::storage::{test_pool, workspace_repo};

    fn setup(pool: &DbPool) -> String {
        let ws = Workspace {
            id: "ws-notif".to_string(),
            name: "Test".to_string(),
            icon: None,
            root_directory: "/tmp".to_string(),
            created_at: 1000,
            updated_at: 1000,
            last_opened_at: None,
            sort_order: None,
        };
        workspace_repo::create(pool, &ws).unwrap();
        ws.id
    }

    fn sample_notif(id: &str, ws_id: &str) -> Notification {
        Notification {
            id: id.to_string(),
            workspace_id: Some(ws_id.to_string()),
            session_id: None,
            category: "info".to_string(),
            priority: "normal".to_string(),
            title: "Test notification".to_string(),
            body: Some("Body text".to_string()),
            is_read: false,
            created_at: 5000,
            action_type: None,
            action_payload: None,
        }
    }

    #[test]
    fn test_create_and_list() {
        let pool = test_pool();
        let ws_id = setup(&pool);
        create(&pool, &sample_notif("n-1", &ws_id)).unwrap();
        create(&pool, &sample_notif("n-2", &ws_id)).unwrap();
        let all = list_by_workspace(&pool, &ws_id, false).unwrap();
        assert_eq!(all.len(), 2);
    }

    #[test]
    fn test_unread_filter() {
        let pool = test_pool();
        let ws_id = setup(&pool);
        create(&pool, &sample_notif("n-u1", &ws_id)).unwrap();
        create(&pool, &sample_notif("n-u2", &ws_id)).unwrap();
        mark_read(&pool, "n-u1").unwrap();
        let unread = list_by_workspace(&pool, &ws_id, true).unwrap();
        assert_eq!(unread.len(), 1);
        assert_eq!(unread[0].id, "n-u2");
    }

    #[test]
    fn test_mark_all_read() {
        let pool = test_pool();
        let ws_id = setup(&pool);
        create(&pool, &sample_notif("n-ma1", &ws_id)).unwrap();
        create(&pool, &sample_notif("n-ma2", &ws_id)).unwrap();
        mark_all_read(&pool, &ws_id).unwrap();
        let unread = list_by_workspace(&pool, &ws_id, true).unwrap();
        assert_eq!(unread.len(), 0);
    }

    #[test]
    fn test_clear() {
        let pool = test_pool();
        let ws_id = setup(&pool);
        create(&pool, &sample_notif("n-c1", &ws_id)).unwrap();
        clear(&pool, &ws_id).unwrap();
        let all = list_by_workspace(&pool, &ws_id, false).unwrap();
        assert_eq!(all.len(), 0);
    }
}
