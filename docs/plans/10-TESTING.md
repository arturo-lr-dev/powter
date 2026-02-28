# Track 10 — Testing & QA

> **Dependencies:** Track 01 (Scaffold)
> **PRD Phase:** All phases (continuous)
> **Owners:** Agent J

---

## 1. Testing Infrastructure

### 1.1 Rust Tests

- [ ] Configure `cargo test` in CI pipeline
- [ ] Set up test database (in-memory SQLite for tests)
- [ ] Create test fixtures module (`src-tauri/src/test_utils.rs`):
  - [ ] Mock workspace data
  - [ ] Mock session data
  - [ ] Mock block data
  - [ ] Mock Claude Code subprocess (fake stream-json output)
- [ ] Configure code coverage with `cargo-llvm-cov` or `tarpaulin`
- [ ] Add coverage threshold check in CI (80% minimum)

### 1.2 Frontend Tests

- [ ] Install and configure Vitest (Vite-native test runner)
- [ ] Install `@testing-library/react` + `@testing-library/user-event`
- [ ] Install `@testing-library/jest-dom` for DOM matchers
- [ ] Create test setup file (`src/test/setup.ts`):
  - [ ] Mock Tauri IPC (`@tauri-apps/api`)
  - [ ] Mock window events
  - [ ] Mock localStorage
- [ ] Configure Vitest for TypeScript paths and React JSX
- [ ] Configure code coverage with `v8` provider
- [ ] Add coverage threshold check in CI (80% minimum)

### 1.3 E2E Tests

- [ ] Install and configure WebdriverIO or Playwright for Tauri E2E
- [ ] Set up Tauri test driver (`@tauri-apps/e2e`)
- [ ] Create E2E test helpers:
  - [ ] Launch app
  - [ ] Wait for ready state
  - [ ] Interact with workspace sidebar
  - [ ] Send prompts and wait for blocks
  - [ ] Take screenshots for visual comparison
- [ ] Configure E2E in CI (headless mode on all platforms)

## 2. Rust Unit Tests

### 2.1 Storage Layer

- [ ] Test `workspace_repo`:
  - [ ] Create workspace → verify in DB
  - [ ] List workspaces → correct order
  - [ ] Update workspace → fields changed
  - [ ] Delete workspace → cascade deletes sessions/blocks
  - [ ] Unique name constraint
- [ ] Test `session_repo`:
  - [ ] Create session → correct workspace association
  - [ ] List sessions by workspace
  - [ ] Update token usage
  - [ ] Close session → set ended_at
- [ ] Test `block_repo`:
  - [ ] Create blocks → correct ordering
  - [ ] Batch insert performance (1000 blocks < 100ms)
  - [ ] Full-text search → returns matching blocks
  - [ ] Pagination (cursor-based) → correct pages
  - [ ] Pin/collapse state persistence
- [ ] Test `notification_repo`:
  - [ ] Create notifications
  - [ ] Mark read / mark all read
  - [ ] Filter by priority and category
  - [ ] Clear by workspace
- [ ] Test `settings_repo`:
  - [ ] Set/get settings by namespace
  - [ ] Overwrite existing setting
  - [ ] Get all settings in namespace
  - [ ] Namespace isolation

### 2.2 Workspace Manager

- [ ] Test workspace creation with valid directory
- [ ] Test workspace creation with non-existent directory → error
- [ ] Test CLAUDE.md read/write
- [ ] Test CLAUDE.md with missing `.claude/` directory → creates it
- [ ] Test git info extraction (branch name, dirty state)
- [ ] Test git info on non-git directory → graceful fallback
- [ ] Test environment variable encryption/decryption round-trip
- [ ] Test active workspace tracking

### 2.3 Stream Parser

- [ ] Test parsing valid `AssistantMessage` event
- [ ] Test parsing valid `ToolUse` event
- [ ] Test parsing valid `ToolResult` event
- [ ] Test parsing valid `PermissionRequest` event
- [ ] Test parsing valid `Error` event
- [ ] Test parsing valid `TokenUsage` event
- [ ] Test handling malformed JSON → error without crash
- [ ] Test handling partial JSON lines (buffering)
- [ ] Test handling empty lines between events
- [ ] Test high-throughput parsing (1000 events/second)

### 2.4 Process Manager

- [ ] Test agent spawn → process running
- [ ] Test agent terminate → process killed
- [ ] Test agent spawn with invalid config → error
- [ ] Test concurrent agent limit enforcement
- [ ] Test crash detection → recovery event emitted
- [ ] Test stdin message queuing

### 2.5 Permission Proxy

- [ ] Test permission intercept → event emitted
- [ ] Test approve → response sent to subprocess
- [ ] Test deny → response sent to subprocess
- [ ] Test always-allow rule matching
- [ ] Test timeout → deny after configured timeout
- [ ] Test batch approve → all pending resolved

## 3. Frontend Unit Tests

### 3.1 Shared Components

- [ ] Test `Button` — renders, click handler, disabled state, variants
- [ ] Test `Input` — render, change, validation error display
- [ ] Test `Modal` — open, close, focus trap, escape key
- [ ] Test `Tabs` — render, selection, keyboard nav
- [ ] Test `Toast` — show, auto-dismiss, manual dismiss
- [ ] Test `CommandPalette` — open, search, selection, keyboard nav
- [ ] Test `Badge` — correct colors per status
- [ ] Test `ResizablePanel` — drag resize, min/max constraints

### 3.2 Block Components

- [ ] Test `PromptBlock` — renders user input correctly
- [ ] Test `ResponseBlock` — renders Markdown, code highlighting
- [ ] Test `FileEditBlock` — renders diff view for edits, file content for reads
- [ ] Test `CommandBlock` — renders command, exit code, output
- [ ] Test `ToolUseBlock` — renders tool name, params, result
- [ ] Test `ErrorBlock` — renders error type, message, stack trace
- [ ] Test `PermissionBlock` — renders request, approve/deny buttons, status change
- [ ] Test block collapse/expand toggle
- [ ] Test block pin/unpin toggle

### 3.3 Stores

- [ ] Test `uiStore` — theme change, panel toggle, persistence
- [ ] Test `workspaceStore` — CRUD operations, active workspace switching
- [ ] Test `agentStore` — spawn, terminate, status updates, active agent
- [ ] Test `blockStore` — append, search, pin, collapse
- [ ] Test `notificationStore` — add, read, clear, grouping, DND

### 3.4 Hooks

- [ ] Test `useKeyboardShortcuts` — shortcut registration and execution
- [ ] Test `useBlockNavigation` — up/down navigation, focus tracking
- [ ] Test `useTauriCommand` — invoke with correct args, error handling
- [ ] Test `useSetting` — read, write, default value
- [ ] Test `useWorkspace` — switch, recent workspaces

## 4. Integration Tests

### 4.1 Rust Integration

- [ ] Test full IPC round-trip: create workspace → list → verify
- [ ] Test session lifecycle: create → add blocks → search → close
- [ ] Test agent lifecycle: spawn → send message → receive blocks → terminate
- [ ] Test notification flow: agent event → notification created → queried
- [ ] Test settings flow: set → get → verify persistence across restart

### 4.2 Frontend-Backend Integration

- [ ] Test workspace creation flow: dialog → IPC → sidebar updated
- [ ] Test agent spawn flow: dialog → IPC → tab created → blocks streaming
- [ ] Test permission flow: agent requests → toast + permission block → user approves → agent continues
- [ ] Test notification flow: agent error → notification center + toast
- [ ] Test search flow: query input → IPC → results displayed

## 5. E2E Tests

- [ ] Test first-run wizard flow
- [ ] Test create workspace → create agent → send prompt → see response
- [ ] Test workspace switching preserves state
- [ ] Test multi-agent: 2 agents running, switch between tabs
- [ ] Test split view with 2 agents
- [ ] Test command palette navigation (Cmd+K)
- [ ] Test keyboard shortcuts (Cmd+N, Cmd+W, Cmd+1-9)
- [ ] Test app close → reopen → state restored
- [ ] Test theme switching (visual regression)

## 6. Performance Tests

- [ ] Benchmark: App startup time < 500ms (P95)
- [ ] Benchmark: Workspace switch < 100ms
- [ ] Benchmark: Block rendering with 10K blocks (scroll performance)
- [ ] Benchmark: Stream parser throughput > 1000 events/sec
- [ ] Benchmark: SQLite query for 10K blocks with FTS < 50ms
- [ ] Benchmark: Memory usage < 100MB with 3 active agents
- [ ] Benchmark: Memory usage < 200MB with 10K blocks loaded
- [ ] Stress test: Spawn and terminate 20 agents sequentially (no leaks)
- [ ] Stress test: Rapid workspace switching (50 switches in 10s)
- [ ] Profile: No memory leaks over 1-hour session

## 7. Cross-Platform Testing

- [ ] CI matrix tests on:
  - [ ] macOS arm64 (Apple Silicon)
  - [ ] macOS x86_64
  - [ ] Windows x64
  - [ ] Ubuntu 22.04 x64
- [ ] WebView rendering consistency checks:
  - [ ] CSS custom properties support
  - [ ] Flexbox/Grid rendering
  - [ ] Scrollbar styling
  - [ ] Font rendering
- [ ] Platform-specific feature tests:
  - [ ] macOS: Cmd shortcuts, dock badge, native notifications
  - [ ] Windows: Ctrl shortcuts, taskbar badge, toast notifications
  - [ ] Linux: Ctrl shortcuts, D-Bus notifications

## Acceptance Criteria

- [ ] CI pipeline runs all tests on every PR for all 3 platforms
- [ ] Rust unit test coverage > 80%
- [ ] Frontend unit test coverage > 80%
- [ ] All E2E tests pass on macOS, Windows, and Linux
- [ ] Performance benchmarks pass with defined thresholds
- [ ] No memory leaks detected in 1-hour stress test
- [ ] Test run completes in < 10 minutes on CI
- [ ] Coverage reports are published as CI artifacts
- [ ] Flaky test rate < 1%
