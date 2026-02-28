# Track 05 — Block System

> **Dependencies:** Track 04 (Frontend Shell)
> **PRD Phase:** Phase 1 Week 4 (v1) + Phase 2 Week 10 (v2)
> **Owners:** Agent E

---

## 1. Block Data Model

- [ ] Define TypeScript types in `types/blocks.ts`:
  ```typescript
  type BlockType =
    | 'prompt'
    | 'response'
    | 'file_edit'
    | 'command'
    | 'tool_use'
    | 'error'
    | 'permission';

  interface Block {
    id: string;
    sessionId: string;
    type: BlockType;
    content: string;
    metadata: BlockMetadata;
    createdAt: number;
    sortOrder: number;
    isPinned: boolean;
    isCollapsed: boolean;
  }
  ```
- [ ] Define `BlockMetadata` union type per block type:
  - [ ] `PromptMetadata` — raw input text
  - [ ] `ResponseMetadata` — thinking tokens, model used
  - [ ] `FileEditMetadata` — file path, before/after content, edit type (read/write/edit)
  - [ ] `CommandMetadata` — command string, exit code, duration
  - [ ] `ToolUseMetadata` — tool name, input params, output, duration
  - [ ] `ErrorMetadata` — error type, message, stack trace
  - [ ] `PermissionMetadata` — tool name, description, status (pending/approved/denied), request ID

## 2. Block Store

- [ ] Implement `stores/blockStore.ts`:
  - [ ] `blocks: Block[]` — blocks for current session (virtualized)
  - [ ] `loadBlocks(sessionId)` — fetch from backend with pagination
  - [ ] `appendBlock(block)` — add new block (from Tauri event)
  - [ ] `updateBlock(id, updates)` — update block state
  - [ ] `togglePin(blockId)`
  - [ ] `toggleCollapse(blockId)`
  - [ ] `collapseAll()` / `expandAll()`
  - [ ] `searchBlocks(query)` — full-text search via backend
  - [ ] `pinnedBlocks` — derived selector
- [ ] Implement React Query hooks:
  - [ ] `useBlocks(sessionId)` — paginated block fetching
  - [ ] `useBlockSearch(query, workspaceId?)` — search with debounce
  - [ ] `usePinnedBlocks(sessionId)` — pinned blocks list
- [ ] Subscribe to Tauri events for real-time block updates

## 3. Block Renderers (v1)

### 3.1 Base Block Component

- [ ] Implement `blocks/BlockContainer.tsx` (styled per 04B Visual Design Language):
  - [ ] Wrapper for all block types with `--bg-surface` background
  - [ ] Colored top-border per block type (cyan, blue, violet, red, amber — see 04B sec 4.4)
  - [ ] Block header: type label (monospace uppercase, letter-spacing 0.05em), timestamp in `--text-secondary`, collapse toggle, pin button, copy button
  - [ ] Collapse/expand animation: height transition 150ms with `cubic-bezier(0.16, 1, 0.3, 1)`
  - [ ] Hover state: left border brightens + background lifts to `--bg-elevated`
  - [ ] Keyboard focus: full `glow-focus` ring (cyan box-shadow)
  - [ ] New block entrance: slide up 8px + fade in 150ms + brief glow flash on top border
  - [ ] Right-click context menu: glass morphism dropdown
  - [ ] Selected state: subtle accent background tint

### 3.2 Prompt Block

- [ ] Implement `blocks/PromptBlock.tsx`:
  - [ ] Dark background, monospace font
  - [ ] User input text with basic formatting
  - [ ] Timestamp on the right
  - [ ] "Re-send" action button (sends same prompt again)

### 3.3 Response Block

- [ ] Implement `blocks/ResponseBlock.tsx`:
  - [ ] Light/elevated background
  - [ ] Markdown rendering with:
    - [ ] Headings, bold, italic, lists
    - [ ] Inline code with monospace + subtle background
    - [ ] Code blocks with syntax highlighting (shiki/prism)
    - [ ] Language badge on code blocks
    - [ ] Copy button on code blocks
    - [ ] Tables
    - [ ] Links (open in external browser)
  - [ ] Thinking section (collapsible, italic, dimmed text)
  - [ ] Streaming state: blinking block cursor at end of text + faint glow on block bottom edge
  - [ ] Streaming indicator: thin gradient sweep bar (accent → transparent) at block bottom
  - [ ] Token count badge in `--text-ghost` monospace (input/output)

### 3.4 File Edit Block

- [ ] Implement `blocks/FileEditBlock.tsx`:
  - [ ] File path header with file icon
  - [ ] Edit type badge: "Read", "Write", "Edit"
  - [ ] For reads: syntax-highlighted file content (truncated with "show more")
  - [ ] For writes: full file content with syntax highlighting
  - [ ] For edits: unified diff view with:
    - [ ] Line numbers (before/after)
    - [ ] Green/red highlighting for additions/deletions
    - [ ] Context lines (3 lines before/after changes)
    - [ ] "Show full file" toggle
  - [ ] "Open in editor" button (invoke system default editor)

### 3.5 Command Block

- [ ] Implement `blocks/CommandBlock.tsx`:
  - [ ] Terminal chrome: mini `● ● ●` dots in header (decorative, accent colored)
  - [ ] `--bg-void` background (deepest dark — full terminal immersion)
  - [ ] Command string with `$` prefix in `--glow-primary` color
  - [ ] Exit code badge: `✓ 0` with green glow or `✗ 1` with red glow
  - [ ] Execution duration in `--text-tertiary`
  - [ ] Output area:
    - [ ] Monospace font, `--font-sm` size
    - [ ] ANSI color code rendering (via xterm.js or ansi-to-html)
    - [ ] Collapsible for long output (show first 20 lines + "show more")
    - [ ] Custom scrollbar with thin cyan-on-hover thumb
  - [ ] "Re-run" ghost button with accent hover glow

### 3.6 Tool Use Block

- [ ] Implement `blocks/ToolUseBlock.tsx`:
  - [ ] Tool name header with MCP icon
  - [ ] Collapsible by default
  - [ ] Input parameters: JSON tree view (collapsible)
  - [ ] Output/result: formatted based on content type
  - [ ] Duration badge
  - [ ] Error state (red border) if tool failed

### 3.7 Error Block

- [ ] Implement `blocks/ErrorBlock.tsx`:
  - [ ] Red accent left border
  - [ ] Error type badge (API error, build error, permission denied, etc.)
  - [ ] Error message (monospace)
  - [ ] Stack trace (collapsible)
  - [ ] "Retry" action button (if applicable)
  - [ ] "Copy error" button

### 3.8 Permission Block

- [ ] Implement `blocks/PermissionBlock.tsx`:
  - [ ] Amber glowing top-border + `glow-warning` ambient shadow
  - [ ] Border pulses amber glow 3x on appearance, then holds steady
  - [ ] Tool name and description in monospace
  - [ ] Details of what's being requested (file path, command, etc.)
  - [ ] Action buttons: "Approve" (primary with glow), "Deny" (ghost), "Always Allow" (secondary)
  - [ ] Status: `◉ WAITING` amber glow-breathe → `✓ APPROVED` green → `✗ DENIED` red
  - [ ] Auto-scroll to permission block when it appears
  - [ ] `Cmd+Enter` shortcut to approve focused permission

## 4. Block Navigation

- [ ] Implement `hooks/useBlockNavigation.ts`:
  - [ ] `Cmd+Up` — focus previous block
  - [ ] `Cmd+Down` — focus next block
  - [ ] `Home` — jump to first block
  - [ ] `End` — jump to last block
  - [ ] Track currently focused block ID
  - [ ] Auto-scroll to focused block
  - [ ] Visual focus indicator on active block
- [ ] Implement smooth auto-scroll to latest block during streaming
- [ ] Implement "jump to bottom" button when scrolled up
- [ ] Implement virtualized rendering with `react-virtuoso` for performance:
  - [ ] Only render visible blocks + buffer
  - [ ] Dynamic item heights (blocks vary in size)
  - [ ] Preserve scroll position on block updates

## 5. Block System v2 (Phase 2)

### 5.1 Block Search

- [ ] Implement `blocks/BlockSearch.tsx`:
  - [ ] Search overlay with `Cmd+F` (current session) and `Cmd+Shift+F` (workspace)
  - [ ] Real-time search with result highlighting in blocks
  - [ ] Result count indicator ("3 of 12 matches")
  - [ ] Navigate between matches with `Enter` / `Shift+Enter`
  - [ ] Filter by block type (dropdown)
  - [ ] Debounced search input (300ms)

### 5.2 Block Pinning

- [ ] Implement `blocks/PinnedBlocksPanel.tsx`:
  - [ ] Show pinned blocks at top of session (sticky section)
  - [ ] Or show in a separate panel/overlay
  - [ ] Pin/unpin toggle on each block
  - [ ] Pinned blocks persist across sessions (stored in SQLite)
  - [ ] Click pinned block to scroll to its position in history

### 5.3 Block Sharing

- [ ] Implement `blocks/BlockShareMenu.tsx`:
  - [ ] Copy as plain text
  - [ ] Copy as Markdown
  - [ ] Copy as formatted HTML
  - [ ] Include/exclude metadata (timestamp, model, etc.)
  - [ ] Multi-block selection: shift+click to select range, copy all selected

### 5.4 Enhanced Diff View

- [ ] Implement `blocks/DiffView.tsx`:
  - [ ] Side-by-side diff view (toggle from unified)
  - [ ] Syntax highlighting in diff
  - [ ] Word-level diff highlighting (not just line-level)
  - [ ] Minimap for long diffs
  - [ ] "Accept changes" / "Revert" buttons (if applicable)

## Acceptance Criteria

- [ ] All 7 block types render correctly with proper styling
- [ ] Block navigation with Cmd+Up/Down works smoothly
- [ ] Virtualized rendering handles 10K+ blocks without lag
- [ ] Streaming response shows animated typing indicator
- [ ] Code syntax highlighting works for 10+ languages
- [ ] File edit diff view shows correct additions/deletions
- [ ] Permission blocks have working approve/deny buttons
- [ ] Block search finds results across current session
- [ ] Pinned blocks persist and are accessible across sessions
- [ ] Copy as Markdown produces valid, well-formatted output
- [ ] All blocks are keyboard-accessible
- [ ] Block rendering performance: < 16ms per frame (60fps)
