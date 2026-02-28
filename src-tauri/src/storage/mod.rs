//! Storage module.
//! Manages SQLite database access through the repository pattern.

pub mod block_repo;
pub mod migrations;
pub mod notification_repo;
pub mod session_repo;
pub mod settings_repo;
pub mod workspace_repo;

use rusqlite::Connection;
use std::path::Path;
use std::sync::{Arc, Mutex};

/// Thread-safe wrapper around an SQLite connection.
#[derive(Clone)]
pub struct DbPool {
    inner: Arc<Mutex<Connection>>,
}

impl DbPool {
    /// Acquire the database connection lock and return a guard.
    /// Panics if the mutex is poisoned.
    pub fn conn(&self) -> std::sync::MutexGuard<'_, Connection> {
        self.inner.lock().expect("database mutex poisoned")
    }
}

/// Initialize the database at the given app data directory.
/// Creates the database file, enables WAL mode and foreign keys, and runs migrations.
pub fn init_db(app_data_dir: &Path) -> Result<DbPool, rusqlite::Error> {
    std::fs::create_dir_all(app_data_dir).map_err(|e| {
        rusqlite::Error::SqliteFailure(
            rusqlite::ffi::Error::new(rusqlite::ffi::SQLITE_CANTOPEN),
            Some(e.to_string()),
        )
    })?;

    let db_path = app_data_dir.join("powter.db");
    let conn = Connection::open(db_path)?;

    conn.execute_batch(
        "PRAGMA journal_mode = WAL;
         PRAGMA foreign_keys = ON;
         PRAGMA busy_timeout = 5000;",
    )?;

    migrations::run_migrations(&conn)?;

    Ok(DbPool {
        inner: Arc::new(Mutex::new(conn)),
    })
}

/// Create an in-memory DbPool for testing.
#[cfg(test)]
pub fn test_pool() -> DbPool {
    let conn = Connection::open_in_memory().unwrap();
    conn.execute_batch(
        "PRAGMA foreign_keys = ON;
         PRAGMA busy_timeout = 5000;",
    )
    .unwrap();
    migrations::run_migrations(&conn).unwrap();
    DbPool {
        inner: Arc::new(Mutex::new(conn)),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_init_db_creates_file() {
        let dir = std::env::temp_dir().join("test_init_db");
        let _ = std::fs::remove_dir_all(&dir);
        let pool = init_db(&dir).unwrap();
        assert!(dir.join("powter.db").exists());
        // Verify we can query
        let conn = pool.conn();
        let count: i64 = conn
            .query_row("SELECT COUNT(*) FROM workspaces", [], |row| row.get(0))
            .unwrap();
        assert_eq!(count, 0);
        let _ = std::fs::remove_dir_all(&dir);
    }
}
