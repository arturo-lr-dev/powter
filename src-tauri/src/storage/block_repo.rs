//! Repository for block CRUD operations with FTS5 search and cursor pagination.

use crate::models::{Block, BlockPage};
use crate::storage::DbPool;
use rusqlite::params;

/// Create a single block record.
pub fn create(pool: &DbPool, block: &Block) -> Result<Block, rusqlite::Error> {
    let conn = pool.conn();
    conn.execute(
        "INSERT INTO blocks (id, session_id, block_type, content, metadata, created_at, sort_order, is_pinned, is_collapsed)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)",
        params![
            block.id,
            block.session_id,
            block.block_type,
            block.content,
            block.metadata,
            block.created_at,
            block.sort_order,
            block.is_pinned as i32,
            block.is_collapsed as i32,
        ],
    )?;
    Ok(block.clone())
}

/// Batch create blocks in a single transaction.
pub fn batch_create(pool: &DbPool, blocks: &[Block]) -> Result<Vec<Block>, rusqlite::Error> {
    let conn = pool.conn();
    let tx = conn.unchecked_transaction()?;
    for block in blocks {
        tx.execute(
            "INSERT INTO blocks (id, session_id, block_type, content, metadata, created_at, sort_order, is_pinned, is_collapsed)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)",
            params![
                block.id,
                block.session_id,
                block.block_type,
                block.content,
                block.metadata,
                block.created_at,
                block.sort_order,
                block.is_pinned as i32,
                block.is_collapsed as i32,
            ],
        )?;
    }
    tx.commit()?;
    Ok(blocks.to_vec())
}

/// List blocks by session with cursor-based pagination.
/// Cursor is the sort_order of the last item from the previous page.
pub fn list_by_session(
    pool: &DbPool,
    session_id: &str,
    cursor: Option<&str>,
    limit: u32,
) -> Result<BlockPage, rusqlite::Error> {
    let conn = pool.conn();
    let fetch_limit = limit + 1; // fetch one extra to detect next page

    let mut blocks: Vec<Block> = if let Some(cursor_val) = cursor {
        let cursor_sort: i64 = cursor_val.parse().unwrap_or(0);
        let mut stmt = conn.prepare(
            "SELECT id, session_id, block_type, content, metadata, created_at, sort_order, is_pinned, is_collapsed
             FROM blocks WHERE session_id = ?1 AND sort_order > ?2
             ORDER BY sort_order ASC LIMIT ?3",
        )?;
        let rows = stmt.query_map(params![session_id, cursor_sort, fetch_limit], row_to_block)?;
        rows.collect::<Result<Vec<_>, _>>()?
    } else {
        let mut stmt = conn.prepare(
            "SELECT id, session_id, block_type, content, metadata, created_at, sort_order, is_pinned, is_collapsed
             FROM blocks WHERE session_id = ?1
             ORDER BY sort_order ASC LIMIT ?2",
        )?;
        let rows = stmt.query_map(params![session_id, fetch_limit], row_to_block)?;
        rows.collect::<Result<Vec<_>, _>>()?
    };

    let next_cursor = if blocks.len() > limit as usize {
        blocks.pop(); // remove the extra
        blocks.last().map(|b| b.sort_order.to_string())
    } else {
        None
    };

    Ok(BlockPage {
        blocks,
        next_cursor,
    })
}

/// Get a single block by ID.
pub fn get(pool: &DbPool, id: &str) -> Result<Block, rusqlite::Error> {
    let conn = pool.conn();
    conn.query_row(
        "SELECT id, session_id, block_type, content, metadata, created_at, sort_order, is_pinned, is_collapsed
         FROM blocks WHERE id = ?1",
        params![id],
        row_to_block,
    )
}

/// Full-text search on block content within a session.
pub fn search(pool: &DbPool, session_id: &str, query: &str) -> Result<Vec<Block>, rusqlite::Error> {
    let conn = pool.conn();
    let mut stmt = conn.prepare(
        "SELECT b.id, b.session_id, b.block_type, b.content, b.metadata, b.created_at, b.sort_order, b.is_pinned, b.is_collapsed
         FROM blocks b
         JOIN blocks_fts ON blocks_fts.rowid = b.rowid
         WHERE b.session_id = ?1 AND blocks_fts MATCH ?2
         ORDER BY rank",
    )?;
    let rows = stmt.query_map(params![session_id, query], row_to_block)?;
    rows.collect()
}

/// Update the pinned status of a block.
pub fn update_pinned(pool: &DbPool, id: &str, pinned: bool) -> Result<(), rusqlite::Error> {
    let conn = pool.conn();
    conn.execute(
        "UPDATE blocks SET is_pinned = ?1 WHERE id = ?2",
        params![pinned as i32, id],
    )?;
    Ok(())
}

/// Update the collapsed status of a block.
pub fn update_collapsed(pool: &DbPool, id: &str, collapsed: bool) -> Result<(), rusqlite::Error> {
    let conn = pool.conn();
    conn.execute(
        "UPDATE blocks SET is_collapsed = ?1 WHERE id = ?2",
        params![collapsed as i32, id],
    )?;
    Ok(())
}

/// Delete a block by ID.
pub fn delete(pool: &DbPool, id: &str) -> Result<(), rusqlite::Error> {
    let conn = pool.conn();
    conn.execute("DELETE FROM blocks WHERE id = ?1", params![id])?;
    Ok(())
}

fn row_to_block(row: &rusqlite::Row) -> Result<Block, rusqlite::Error> {
    Ok(Block {
        id: row.get(0)?,
        session_id: row.get(1)?,
        block_type: row.get(2)?,
        content: row.get(3)?,
        metadata: row.get(4)?,
        created_at: row.get(5)?,
        sort_order: row.get(6)?,
        is_pinned: row.get::<_, i32>(7)? != 0,
        is_collapsed: row.get::<_, i32>(8)? != 0,
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::models::{Session, Workspace};
    use crate::storage::{session_repo, test_pool, workspace_repo};

    fn setup(pool: &DbPool) -> String {
        let ws = Workspace {
            id: "ws-blk".to_string(),
            name: "Test".to_string(),
            icon: None,
            root_directory: "/tmp".to_string(),
            created_at: 1000,
            updated_at: 1000,
            last_opened_at: None,
            sort_order: None,
        };
        workspace_repo::create(pool, &ws).unwrap();
        let sess = Session {
            id: "sess-blk".to_string(),
            workspace_id: "ws-blk".to_string(),
            agent_name: None,
            model: None,
            started_at: 2000,
            ended_at: None,
            status: "active".to_string(),
            token_usage_input: 0,
            token_usage_output: 0,
        };
        session_repo::create(pool, &sess).unwrap();
        sess.id
    }

    fn sample_block(id: &str, session_id: &str, sort: i64) -> Block {
        Block {
            id: id.to_string(),
            session_id: session_id.to_string(),
            block_type: "text".to_string(),
            content: format!("Content for {id}"),
            metadata: None,
            created_at: 3000,
            sort_order: sort,
            is_pinned: false,
            is_collapsed: false,
        }
    }

    #[test]
    fn test_create_and_get() {
        let pool = test_pool();
        let sess_id = setup(&pool);
        let blk = sample_block("b-1", &sess_id, 0);
        create(&pool, &blk).unwrap();
        let fetched = get(&pool, "b-1").unwrap();
        assert_eq!(fetched.content, "Content for b-1");
    }

    #[test]
    fn test_batch_create() {
        let pool = test_pool();
        let sess_id = setup(&pool);
        let blocks: Vec<Block> = (0..5)
            .map(|i| sample_block(&format!("bb-{i}"), &sess_id, i))
            .collect();
        let created = batch_create(&pool, &blocks).unwrap();
        assert_eq!(created.len(), 5);
    }

    #[test]
    fn test_cursor_pagination() {
        let pool = test_pool();
        let sess_id = setup(&pool);
        let blocks: Vec<Block> = (0..10)
            .map(|i| sample_block(&format!("bp-{i}"), &sess_id, i))
            .collect();
        batch_create(&pool, &blocks).unwrap();

        let page1 = list_by_session(&pool, &sess_id, None, 3).unwrap();
        assert_eq!(page1.blocks.len(), 3);
        assert!(page1.next_cursor.is_some());

        let page2 = list_by_session(&pool, &sess_id, page1.next_cursor.as_deref(), 3).unwrap();
        assert_eq!(page2.blocks.len(), 3);
        assert_eq!(page2.blocks[0].sort_order, 3);
    }

    #[test]
    fn test_fts_search() {
        let pool = test_pool();
        let sess_id = setup(&pool);
        let mut blk1 = sample_block("fs-1", &sess_id, 0);
        blk1.content = "Rust programming language".to_string();
        let mut blk2 = sample_block("fs-2", &sess_id, 1);
        blk2.content = "JavaScript runtime environment".to_string();
        create(&pool, &blk1).unwrap();
        create(&pool, &blk2).unwrap();

        let results = search(&pool, &sess_id, "Rust").unwrap();
        assert_eq!(results.len(), 1);
        assert_eq!(results[0].id, "fs-1");
    }

    #[test]
    fn test_update_pinned_and_collapsed() {
        let pool = test_pool();
        let sess_id = setup(&pool);
        create(&pool, &sample_block("b-pc", &sess_id, 0)).unwrap();

        update_pinned(&pool, "b-pc", true).unwrap();
        assert!(get(&pool, "b-pc").unwrap().is_pinned);

        update_collapsed(&pool, "b-pc", true).unwrap();
        assert!(get(&pool, "b-pc").unwrap().is_collapsed);
    }

    #[test]
    fn test_delete() {
        let pool = test_pool();
        let sess_id = setup(&pool);
        create(&pool, &sample_block("b-del", &sess_id, 0)).unwrap();
        delete(&pool, "b-del").unwrap();
        assert!(get(&pool, "b-del").is_err());
    }
}
