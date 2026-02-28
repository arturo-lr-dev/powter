//! Repository for key-value settings organized by namespace.

use crate::storage::DbPool;
use rusqlite::params;
use std::collections::HashMap;

/// Get a single setting value.
pub fn get(pool: &DbPool, namespace: &str, key: &str) -> Result<Option<String>, rusqlite::Error> {
    let conn = pool.conn();
    let result = conn.query_row(
        "SELECT value FROM settings WHERE namespace = ?1 AND key = ?2",
        params![namespace, key],
        |row| row.get(0),
    );
    match result {
        Ok(val) => Ok(Some(val)),
        Err(rusqlite::Error::QueryReturnedNoRows) => Ok(None),
        Err(e) => Err(e),
    }
}

/// Set a setting value (upsert).
pub fn set(pool: &DbPool, namespace: &str, key: &str, value: &str) -> Result<(), rusqlite::Error> {
    let conn = pool.conn();
    conn.execute(
        "INSERT INTO settings (namespace, key, value) VALUES (?1, ?2, ?3)
         ON CONFLICT(namespace, key) DO UPDATE SET value = excluded.value",
        params![namespace, key, value],
    )?;
    Ok(())
}

/// Get all settings in a namespace.
pub fn get_all(pool: &DbPool, namespace: &str) -> Result<HashMap<String, String>, rusqlite::Error> {
    let conn = pool.conn();
    let mut stmt = conn.prepare("SELECT key, value FROM settings WHERE namespace = ?1")?;
    let rows = stmt.query_map(params![namespace], |row| {
        Ok((row.get::<_, String>(0)?, row.get::<_, String>(1)?))
    })?;
    let mut map = HashMap::new();
    for row in rows {
        let (k, v) = row?;
        map.insert(k, v);
    }
    Ok(map)
}

/// Delete a single setting.
pub fn delete(pool: &DbPool, namespace: &str, key: &str) -> Result<(), rusqlite::Error> {
    let conn = pool.conn();
    conn.execute(
        "DELETE FROM settings WHERE namespace = ?1 AND key = ?2",
        params![namespace, key],
    )?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::storage::test_pool;

    #[test]
    fn test_set_and_get() {
        let pool = test_pool();
        set(&pool, "ui", "theme", "dark").unwrap();
        assert_eq!(get(&pool, "ui", "theme").unwrap(), Some("dark".to_string()));
    }

    #[test]
    fn test_get_missing() {
        let pool = test_pool();
        assert_eq!(get(&pool, "ui", "nonexistent").unwrap(), None);
    }

    #[test]
    fn test_upsert() {
        let pool = test_pool();
        set(&pool, "ui", "theme", "dark").unwrap();
        set(&pool, "ui", "theme", "light").unwrap();
        assert_eq!(
            get(&pool, "ui", "theme").unwrap(),
            Some("light".to_string())
        );
    }

    #[test]
    fn test_get_all() {
        let pool = test_pool();
        set(&pool, "editor", "font_size", "14").unwrap();
        set(&pool, "editor", "tab_size", "4").unwrap();
        set(&pool, "other", "key", "val").unwrap();
        let all = get_all(&pool, "editor").unwrap();
        assert_eq!(all.len(), 2);
        assert_eq!(all.get("font_size"), Some(&"14".to_string()));
    }

    #[test]
    fn test_delete() {
        let pool = test_pool();
        set(&pool, "ui", "theme", "dark").unwrap();
        delete(&pool, "ui", "theme").unwrap();
        assert_eq!(get(&pool, "ui", "theme").unwrap(), None);
    }
}
