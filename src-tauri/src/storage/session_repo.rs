//! Repository for session CRUD operations.

use crate::models::Session;
use crate::storage::DbPool;
use rusqlite::params;

/// Create a new session record.
pub fn create(pool: &DbPool, session: &Session) -> Result<Session, rusqlite::Error> {
    let conn = pool.conn();
    conn.execute(
        "INSERT INTO sessions (id, workspace_id, agent_name, model, started_at, ended_at, status, token_usage_input, token_usage_output)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)",
        params![
            session.id,
            session.workspace_id,
            session.agent_name,
            session.model,
            session.started_at,
            session.ended_at,
            session.status,
            session.token_usage_input,
            session.token_usage_output,
        ],
    )?;
    Ok(session.clone())
}

/// List sessions for a workspace, ordered by started_at DESC.
pub fn list_by_workspace(
    pool: &DbPool,
    workspace_id: &str,
) -> Result<Vec<Session>, rusqlite::Error> {
    let conn = pool.conn();
    let mut stmt = conn.prepare(
        "SELECT id, workspace_id, agent_name, model, started_at, ended_at, status, token_usage_input, token_usage_output
         FROM sessions WHERE workspace_id = ?1 ORDER BY started_at DESC",
    )?;
    let rows = stmt.query_map(params![workspace_id], row_to_session)?;
    rows.collect()
}

/// Get a single session by ID.
pub fn get(pool: &DbPool, id: &str) -> Result<Session, rusqlite::Error> {
    let conn = pool.conn();
    conn.query_row(
        "SELECT id, workspace_id, agent_name, model, started_at, ended_at, status, token_usage_input, token_usage_output
         FROM sessions WHERE id = ?1",
        params![id],
        row_to_session,
    )
}

/// Update session status and optionally set ended_at.
pub fn update_status(
    pool: &DbPool,
    id: &str,
    status: &str,
    ended_at: Option<i64>,
) -> Result<(), rusqlite::Error> {
    let conn = pool.conn();
    conn.execute(
        "UPDATE sessions SET status = ?1, ended_at = ?2 WHERE id = ?3",
        params![status, ended_at, id],
    )?;
    Ok(())
}

/// Update token usage counters.
pub fn update_token_usage(
    pool: &DbPool,
    id: &str,
    input: i64,
    output: i64,
) -> Result<(), rusqlite::Error> {
    let conn = pool.conn();
    conn.execute(
        "UPDATE sessions SET token_usage_input = ?1, token_usage_output = ?2 WHERE id = ?3",
        params![input, output, id],
    )?;
    Ok(())
}

/// Delete a session by ID.
pub fn delete(pool: &DbPool, id: &str) -> Result<(), rusqlite::Error> {
    let conn = pool.conn();
    conn.execute("DELETE FROM sessions WHERE id = ?1", params![id])?;
    Ok(())
}

fn row_to_session(row: &rusqlite::Row) -> Result<Session, rusqlite::Error> {
    Ok(Session {
        id: row.get(0)?,
        workspace_id: row.get(1)?,
        agent_name: row.get(2)?,
        model: row.get(3)?,
        started_at: row.get(4)?,
        ended_at: row.get(5)?,
        status: row.get(6)?,
        token_usage_input: row.get(7)?,
        token_usage_output: row.get(8)?,
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::models::Workspace;
    use crate::storage::{test_pool, workspace_repo};

    fn setup_workspace(pool: &DbPool) -> String {
        let ws = Workspace {
            id: "ws-sess".to_string(),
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

    fn sample_session(id: &str, workspace_id: &str) -> Session {
        Session {
            id: id.to_string(),
            workspace_id: workspace_id.to_string(),
            agent_name: Some("claude".to_string()),
            model: Some("opus".to_string()),
            started_at: 2000,
            ended_at: None,
            status: "active".to_string(),
            token_usage_input: 0,
            token_usage_output: 0,
        }
    }

    #[test]
    fn test_create_and_get() {
        let pool = test_pool();
        let ws_id = setup_workspace(&pool);
        let sess = sample_session("s-1", &ws_id);
        create(&pool, &sess).unwrap();
        let fetched = get(&pool, "s-1").unwrap();
        assert_eq!(fetched.status, "active");
    }

    #[test]
    fn test_list_by_workspace() {
        let pool = test_pool();
        let ws_id = setup_workspace(&pool);
        create(&pool, &sample_session("s-a", &ws_id)).unwrap();
        create(&pool, &sample_session("s-b", &ws_id)).unwrap();
        let all = list_by_workspace(&pool, &ws_id).unwrap();
        assert_eq!(all.len(), 2);
    }

    #[test]
    fn test_update_status() {
        let pool = test_pool();
        let ws_id = setup_workspace(&pool);
        create(&pool, &sample_session("s-st", &ws_id)).unwrap();
        update_status(&pool, "s-st", "completed", Some(3000)).unwrap();
        let fetched = get(&pool, "s-st").unwrap();
        assert_eq!(fetched.status, "completed");
        assert_eq!(fetched.ended_at, Some(3000));
    }

    #[test]
    fn test_update_token_usage() {
        let pool = test_pool();
        let ws_id = setup_workspace(&pool);
        create(&pool, &sample_session("s-tu", &ws_id)).unwrap();
        update_token_usage(&pool, "s-tu", 100, 200).unwrap();
        let fetched = get(&pool, "s-tu").unwrap();
        assert_eq!(fetched.token_usage_input, 100);
        assert_eq!(fetched.token_usage_output, 200);
    }

    #[test]
    fn test_delete() {
        let pool = test_pool();
        let ws_id = setup_workspace(&pool);
        create(&pool, &sample_session("s-del", &ws_id)).unwrap();
        delete(&pool, "s-del").unwrap();
        assert!(get(&pool, "s-del").is_err());
    }
}
