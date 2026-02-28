# Track 02 — Rust Backend Core

> **Dependencies:** Track 01 (Scaffold)
> **PRD Phase:** Phase 1, Weeks 3-5
> **Owners:** Agent B

---

## 1. SQLite Storage Layer

### 1.1 Database Schema

- [ ] Design and create migration system (version-tracked SQL files)
- [ ] Create `workspaces` table:
  ```sql
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  icon TEXT,
  root_directory TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  last_opened_at INTEGER,
  sort_order INTEGER
  ```
- [ ] Create `sessions` table:
  ```sql
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES workspaces(id),
  agent_name TEXT,
  model TEXT,
  started_at INTEGER NOT NULL,
  ended_at INTEGER,
  status TEXT NOT NULL DEFAULT 'active',
  token_usage_input INTEGER DEFAULT 0,
  token_usage_output INTEGER DEFAULT 0
  ```
- [ ] Create `blocks` table:
  ```sql
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES sessions(id),
  block_type TEXT NOT NULL,
  content TEXT NOT NULL,
  metadata TEXT,  -- JSON blob
  created_at INTEGER NOT NULL,
  sort_order INTEGER NOT NULL,
  is_pinned INTEGER DEFAULT 0,
  is_collapsed INTEGER DEFAULT 0
  ```
- [ ] Create `notifications` table:
  ```sql
  id TEXT PRIMARY KEY,
  workspace_id TEXT REFERENCES workspaces(id),
  session_id TEXT REFERENCES sessions(id),
  category TEXT NOT NULL,
  priority TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT,
  is_read INTEGER DEFAULT 0,
  created_at INTEGER NOT NULL,
  action_type TEXT,
  action_payload TEXT
  ```
- [ ] Create `settings` table (key-value with namespace):
  ```sql
  namespace TEXT NOT NULL,
  key TEXT NOT NULL,
  value TEXT NOT NULL,
  PRIMARY KEY (namespace, key)
  ```
- [ ] Create `workspace_env_vars` table (encrypted values):
  ```sql
  workspace_id TEXT NOT NULL REFERENCES workspaces(id),
  key TEXT NOT NULL,
  encrypted_value BLOB NOT NULL,
  PRIMARY KEY (workspace_id, key)
  ```
- [ ] Create full-text search index on `blocks.content`

### 1.2 Storage Module

- [ ] Implement `storage/mod.rs` with database connection pool
- [ ] Implement `storage/migrations.rs` — run migrations on startup
- [ ] Implement `storage/workspace_repo.rs` — CRUD for workspaces
- [ ] Implement `storage/session_repo.rs` — CRUD for sessions
- [ ] Implement `storage/block_repo.rs` — CRUD for blocks + full-text search
- [ ] Implement `storage/notification_repo.rs` — CRUD for notifications
- [ ] Implement `storage/settings_repo.rs` — CRUD for settings
- [ ] Add pagination support for block queries (cursor-based)
- [ ] Add batch insert for blocks (performance optimization)
- [ ] Write unit tests for all repository methods

## 2. Workspace Manager

- [ ] Implement `workspace/mod.rs` — public API surface
- [ ] Implement `workspace/manager.rs`:
  - [ ] `create_workspace(name, root_dir, icon?)` — validate directory exists, create DB record
  - [ ] `list_workspaces()` — return all workspaces sorted by last_opened
  - [ ] `get_workspace(id)` — return workspace with active session count
  - [ ] `update_workspace(id, updates)` — partial update
  - [ ] `delete_workspace(id)` — cascade delete sessions/blocks/notifications
  - [ ] `set_active_workspace(id)` — track which workspace is currently active
- [ ] Implement `workspace/claude_md.rs`:
  - [ ] `read_claude_md(workspace_root)` — read `.claude/CLAUDE.md` from workspace dir
  - [ ] `write_claude_md(workspace_root, content)` — write CLAUDE.md
  - [ ] `watch_claude_md(workspace_root)` — file watcher for external changes
- [ ] Implement `workspace/git_info.rs`:
  - [ ] `get_git_status(workspace_root)` — branch name, dirty/clean, remote
  - [ ] Use `git2` crate (libgit2 bindings) for reliable cross-platform git access
- [ ] Implement `workspace/env_vars.rs`:
  - [ ] Encrypt/decrypt environment variables using `tauri-plugin-store` or `ring` crate
  - [ ] `set_env_var(workspace_id, key, value)`
  - [ ] `get_env_vars(workspace_id)` — returns decrypted map
  - [ ] `delete_env_var(workspace_id, key)`
- [ ] Write unit tests for workspace manager

## 3. IPC Command Handlers

- [ ] Implement `ipc/mod.rs` — register all Tauri commands
- [ ] Implement `ipc/workspace_commands.rs`:
  - [ ] `#[tauri::command] create_workspace`
  - [ ] `#[tauri::command] list_workspaces`
  - [ ] `#[tauri::command] get_workspace`
  - [ ] `#[tauri::command] update_workspace`
  - [ ] `#[tauri::command] delete_workspace`
  - [ ] `#[tauri::command] get_git_info`
  - [ ] `#[tauri::command] read_claude_md`
  - [ ] `#[tauri::command] write_claude_md`
- [ ] Implement `ipc/session_commands.rs`:
  - [ ] `#[tauri::command] list_sessions`
  - [ ] `#[tauri::command] get_session`
  - [ ] `#[tauri::command] get_session_blocks`
  - [ ] `#[tauri::command] search_blocks`
  - [ ] `#[tauri::command] pin_block`
  - [ ] `#[tauri::command] collapse_block`
- [ ] Implement `ipc/notification_commands.rs`:
  - [ ] `#[tauri::command] list_notifications`
  - [ ] `#[tauri::command] mark_notification_read`
  - [ ] `#[tauri::command] clear_notifications`
- [ ] Implement `ipc/settings_commands.rs`:
  - [ ] `#[tauri::command] get_setting`
  - [ ] `#[tauri::command] set_setting`
  - [ ] `#[tauri::command] get_all_settings`
- [ ] Define shared error types with serde serialization for frontend consumption
- [ ] Add Tauri event emission for real-time updates (workspace changes, new blocks, etc.)
- [ ] Write integration tests for IPC commands

## 4. Application Bootstrap

- [ ] Implement `main.rs`:
  - [ ] Initialize SQLite database with migrations
  - [ ] Register all IPC command handlers
  - [ ] Register Tauri plugins
  - [ ] Set up app state (managed state for DB pool, active workspace)
  - [ ] Configure window settings
- [ ] Implement `lib.rs` — module exports and shared types
- [ ] Define `Error` enum with `From` impls for all error sources
- [ ] Implement graceful shutdown (close DB connections, terminate subprocesses)
- [ ] Add startup time measurement logging

## Acceptance Criteria

- [ ] SQLite database initializes on first launch with all tables created
- [ ] Workspace CRUD operations work end-to-end (Rust → IPC → Frontend)
- [ ] CLAUDE.md can be read/written from workspace directory
- [ ] Git branch info is extracted correctly from workspace directory
- [ ] Environment variables are encrypted at rest in SQLite
- [ ] Block full-text search returns results within 50ms for 10K blocks
- [ ] All IPC commands return properly typed responses to frontend
- [ ] Unit test coverage > 80% for storage and workspace modules
- [ ] `cargo clippy` passes with zero warnings
