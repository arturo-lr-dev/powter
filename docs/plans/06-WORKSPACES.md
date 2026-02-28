# Track 06 — Workspaces

> **Dependencies:** Track 02 (Rust Backend), Track 04 (Frontend Shell)
> **PRD Phase:** Phase 1 Week 5 + Phase 2 Weeks 6-7
> **Owners:** Agent F

---

## 1. Workspace CRUD

### 1.1 Create Workspace

- [ ] Implement `workspace/CreateWorkspaceDialog.tsx`:
  - [ ] Modal dialog triggered by "+" in sidebar
  - [ ] Name input (required, unique validation)
  - [ ] Directory picker (Tauri dialog plugin) for root directory
  - [ ] Icon selector (emoji or predefined icon set)
  - [ ] Template selector (optional — see section 5)
  - [ ] Validate directory exists and is accessible
  - [ ] Auto-detect git repo and show branch
  - [ ] Auto-detect existing `.claude/CLAUDE.md`
  - [ ] Create workspace via IPC → SQLite
  - [ ] Auto-switch to new workspace after creation

### 1.2 Workspace List

- [ ] Implement `workspace/WorkspaceList.tsx`:
  - [ ] Fetches workspaces from backend on mount
  - [ ] Sorted by `last_opened_at` (most recent first)
  - [ ] Each item: icon + name + status indicators
  - [ ] Click to switch workspace
  - [ ] Right-click context menu: rename, settings, delete
  - [ ] Drag-to-reorder (update `sort_order` in backend)
  - [ ] Subscribe to workspace change events for real-time updates

### 1.3 Edit Workspace

- [ ] Implement `workspace/WorkspaceSettingsPanel.tsx` (in right panel "Config" tab):
  - [ ] Name edit (inline)
  - [ ] Icon change
  - [ ] Root directory display (read-only after creation)
  - [ ] Git info display (branch, status)
  - [ ] Environment variables editor (key-value pairs, masked values)
  - [ ] MCP servers configuration (JSON editor)
  - [ ] CLAUDE.md editor (see section 3)
  - [ ] Danger zone: delete workspace (with confirmation)

### 1.4 Delete Workspace

- [ ] Confirmation dialog with workspace name
- [ ] Option: "Also delete session history" (default: keep)
- [ ] Cascade delete via backend (sessions, blocks, notifications, env vars)
- [ ] Switch to next workspace after deletion (or show empty state)

## 2. Workspace Switching & State

- [ ] Implement `hooks/useWorkspace.ts`:
  - [ ] `activeWorkspace` — current workspace data
  - [ ] `switchWorkspace(id)` — change active workspace
  - [ ] `recentWorkspaces` — last 5 opened
- [ ] Implement workspace switching logic:
  - [ ] Save current workspace state (scroll position, active agent tab, right panel state)
  - [ ] Load target workspace state
  - [ ] Restore agent tabs and their sessions
  - [ ] Update sidebar active indicator
  - [ ] Update main panel header (name, git branch)
  - [ ] Log `last_opened_at` to backend
- [ ] Implement workspace keyboard shortcuts:
  - [ ] `Cmd+1` through `Cmd+9` — switch by sidebar position
  - [ ] `Cmd+Shift+[` / `Cmd+Shift+]` — previous/next workspace
- [ ] Handle edge cases:
  - [ ] Workspace directory deleted externally → show warning, offer re-link
  - [ ] No workspaces exist → show onboarding/empty state

## 3. CLAUDE.md Editor

- [ ] Implement `workspace/ClaudeMdEditor.tsx`:
  - [ ] Read `.claude/CLAUDE.md` from workspace root via IPC
  - [ ] Markdown editor with:
    - [ ] Syntax highlighting for Markdown
    - [ ] Line numbers
    - [ ] Auto-save on blur (debounced 1s)
    - [ ] Manual save with `Cmd+S`
  - [ ] External change detection (file watcher in Rust backend):
    - [ ] Show "file changed externally" notification
    - [ ] Offer to reload
  - [ ] Preview pane (toggle — rendered Markdown)
  - [ ] Template insertion: common CLAUDE.md patterns (e.g., "No auto-commit", "Use bun")
  - [ ] Create `.claude/` directory if it doesn't exist

## 4. Quick Switcher (Cmd+K)

- [ ] Implement `workspace/QuickSwitcher.tsx` (extends CommandPalette from Track 04):
  - [ ] Mode 1 — Workspace search:
    - [ ] Fuzzy search across workspace names
    - [ ] Show workspace icon, name, root directory, last opened
    - [ ] Enter to switch, Esc to close
  - [ ] Mode 2 — Session search (prefix: `>`):
    - [ ] Search across session names/agent names in current workspace
    - [ ] Show session date, agent name, first prompt preview
    - [ ] Enter to open session
  - [ ] Mode 3 — Block search (prefix: `/`):
    - [ ] Full-text search across blocks in current workspace
    - [ ] Show block type icon, content preview, session name
    - [ ] Enter to jump to block
  - [ ] Mode 4 — Command search (prefix: `:`):
    - [ ] Search available commands/actions
    - [ ] "New workspace", "New agent", "Toggle theme", etc.
    - [ ] Enter to execute
  - [ ] Recent items at top when query is empty
  - [ ] Keyboard navigation: Up/Down to select, Enter to confirm

## 5. Session Persistence

- [ ] Implement `hooks/useSessionPersistence.ts`:
  - [ ] On app close: save to backend via IPC:
    - [ ] Active workspace ID
    - [ ] Active agent tab per workspace
    - [ ] Scroll position per session
    - [ ] Right panel open/closed state and active tab
    - [ ] Sidebar expanded/collapsed state
    - [ ] Window size and position
  - [ ] On app open: restore from backend:
    - [ ] Reload last active workspace
    - [ ] Restore agent tabs
    - [ ] Restore scroll positions
    - [ ] Restore panel states
    - [ ] Restore window size/position
- [ ] Implement `stores/persistenceStore.ts`:
  - [ ] Serialize UI state to JSON
  - [ ] Save via settings IPC (namespace: `ui_state`)
  - [ ] Load on app startup
  - [ ] Debounced auto-save (every 5 seconds while active)

## 6. Workspace Templates

- [ ] Define template format in `types/workspace-templates.ts`:
  ```typescript
  interface WorkspaceTemplate {
    id: string;
    name: string;
    description: string;
    icon: string;
    claudeMdContent: string;
    suggestedMcpServers: McpServerConfig[];
    suggestedEnvVars: string[];  // just key names
    tags: string[];
  }
  ```
- [ ] Create built-in templates:
  - [ ] **Next.js** — CLAUDE.md with Next.js conventions, common MCP servers
  - [ ] **Python ML** — CLAUDE.md for ML projects, venv instructions
  - [ ] **Rust CLI** — Cargo conventions, clippy settings
  - [ ] **React + TypeScript** — component patterns, testing conventions
  - [ ] **General** — minimal CLAUDE.md template
- [ ] Implement `workspace/TemplateSelector.tsx`:
  - [ ] Grid of template cards in create workspace dialog
  - [ ] Search/filter templates
  - [ ] Preview template content before selection
  - [ ] "Blank" option for no template
- [ ] Store templates as JSON files in app bundle
- [ ] Support user-created templates (save current workspace config as template)

## Acceptance Criteria

- [ ] Can create a workspace by selecting a directory
- [ ] Workspace list shows all workspaces with correct status indicators
- [ ] Switching workspaces preserves and restores complete UI state
- [ ] CLAUDE.md editor loads, edits, and saves correctly
- [ ] External CLAUDE.md changes are detected and surfaced
- [ ] Quick Switcher finds workspaces, sessions, and blocks via fuzzy search
- [ ] `Cmd+1-9` switches workspaces correctly
- [ ] Closing and reopening the app restores exact state (workspace, tabs, scroll)
- [ ] Workspace templates pre-fill CLAUDE.md and config correctly
- [ ] Deleting a workspace cleans up all associated data
- [ ] Environment variables are encrypted and not visible in plaintext
- [ ] Git branch info updates when branch changes
