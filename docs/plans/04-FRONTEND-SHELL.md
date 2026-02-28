# Track 04 — Frontend Shell & Layout

> **Dependencies:** Track 01 (Scaffold)
> **PRD Phase:** Phase 1, Weeks 1-5
> **Owners:** Agent D

---

## 1. Design System & Theming

> **See [Track 04B — Visual Design Language](./04B-VISUAL-DESIGN-LANGUAGE.md) for the complete aesthetic spec: color palette, glow system, typography, atmosphere, motion, and terminal DNA.**

### 1.1 CSS Variables & Tokens

- [ ] Define CSS custom properties in `src/styles/variables.css`:
  - [ ] Color palette per 04B spec: void backgrounds (deep blue-blacks), glow accents (cyan primary), cool text hierarchy
  - [ ] Glow accent system: primary cyan `#00e5ff`, secondary violet, success, warning, error, info
  - [ ] Border system with luminance: default, subtle, glow, active
  - [ ] Spacing scale: 4px base (xs, sm, md, lg, xl, 2xl)
  - [ ] Typography scale: xs(11px), sm(12px), base(13px), md(14px), lg(16px), xl(20px), 2xl(24px), 3xl(32px)
  - [ ] Font families: monospace primary (`Berkeley Mono`, `JetBrains Mono`, `Fira Code`), display (`Geist`, `Satoshi`), body (`Geist Mono`, `IBM Plex Mono`)
  - [ ] Border radius: sm(2px), md(4px), lg(6px) — sharp, technical (no xl rounded corners)
  - [ ] Shadows: colored shadows with subtle accent tint (not gray)
  - [ ] Transitions: fast(100ms), normal(150ms), slow(300ms) with `cubic-bezier(0.16, 1, 0.3, 1)` easing
- [ ] Implement glow utility classes (`glow.css`): ambient, focus, text, pulse, breathe, per-status variants
- [ ] Implement atmosphere layers (`atmosphere.css`): noise overlay, radial glow gradient, optional scanlines
- [ ] Implement glass morphism utilities: `glass`, `glass-heavy` for overlays
- [ ] Implement dark theme (default, flagship) with full glow system
- [ ] Implement light theme (secondary) with adapted glows — terminal blocks stay dark
- [ ] Create `ThemeProvider` component that applies theme class to root
- [ ] Store theme preference via Tauri settings IPC
- [ ] Implement system theme detection and auto-switching
- [ ] Bundle fonts in Tauri app: Berkeley Mono (or JetBrains Mono), Geist, IBM Plex Mono
- [ ] Add "Reduce effects" toggle: disables noise, scanlines, glow animations, backdrop blur

### 1.2 Shared UI Components

- [ ] `Button` — variants: primary, secondary, ghost, danger. Sizes: sm, md, lg
- [ ] `IconButton` — icon-only button with tooltip
- [ ] `Input` — text input with label, error state, description
- [ ] `TextArea` — multiline input with auto-resize
- [ ] `Badge` — status badges (running, error, complete, pending)
- [ ] `Tooltip` — hover tooltip with configurable delay and position
- [ ] `Dropdown` — menu dropdown with keyboard navigation
- [ ] `Modal` — dialog overlay with focus trap
- [ ] `Tabs` — tab navigation with keyboard support
- [ ] `ScrollArea` — custom scrollbar styling (thin, dark-themed)
- [ ] `Separator` — horizontal/vertical divider
- [ ] `Skeleton` — loading placeholder
- [ ] `Toast` — notification toast with auto-dismiss
- [ ] `CommandPalette` — `cmdk`-based palette (Cmd+K shell, content filled by Track 06)
- [ ] `ResizablePanel` — draggable panel divider for three-panel layout
- [ ] `Kbd` — keyboard shortcut display component
- [ ] `Avatar` — workspace/agent icon display
- [ ] `EmptyState` — placeholder for empty panels with icon + message + action

## 2. Three-Panel Layout

### 2.1 Layout Shell

- [ ] Implement `App.tsx` root layout:
  ```
  ┌──────┬─────────────────────┬──────────┐
  │ Left │       Main          │  Right   │
  │ Side │       Panel         │  Panel   │
  │ bar  │                     │ (toggle) │
  │48-64 │    (flex grow)      │ 280-360  │
  │  px  │                     │    px    │
  └──────┴─────────────────────┴──────────┘
  ```
- [ ] Left sidebar: fixed width (48px collapsed, 240px expanded)
- [ ] Main panel: flexible width, fills remaining space
- [ ] Right panel: collapsible (280-360px), toggle with `Cmd+Shift+A`
- [ ] Implement panel resize with drag handles (min/max constraints)
- [ ] Persist panel sizes to settings
- [ ] Handle window resize gracefully (collapse right panel below 1200px)

### 2.2 Left Sidebar

- [ ] Implement `WorkspaceSidebar` component:
  - [ ] Workspace icon list (vertically stacked)
  - [ ] Active workspace indicator (accent border/highlight)
  - [ ] Workspace tooltip on hover (name + active agent count)
  - [ ] "+" button to create new workspace
  - [ ] Settings gear icon at bottom
  - [ ] Drag-to-reorder workspaces
- [ ] Implement collapsed state (icon-only, 48px)
- [ ] Implement expanded state (icon + name, 240px) on hover or toggle
- [ ] Keyboard navigation: `Cmd+1-9` to switch workspaces
- [ ] Show status indicators on workspace icons (with glow per 04B spec):
  - [ ] Green dot + `glow-pulse`: agents running
  - [ ] Red dot + static glow: error/permission needed
  - [ ] Cyan dot: notifications unread
  - [ ] Active workspace: left border bar glows solid accent

### 2.3 Main Panel

- [ ] Implement `MainPanel` component:
  - [ ] Header bar: workspace name, git branch badge, agent selector tabs
  - [ ] Block view area: virtualized scrollable list (Track 05 content)
  - [ ] Input area at bottom: prompt input with send button
- [ ] Implement `PromptInput` component (terminal-styled per 04B spec):
  - [ ] Terminal prompt prefix: `workspace_name ~/path (branch) ❯` in accent color
  - [ ] Multiline text area with monospace font + auto-resize
  - [ ] Custom block cursor with cyan glow (blinking, terminal-style)
  - [ ] Subtle bottom border that glows `--glow-primary` on focus
  - [ ] Sharp corners (2px max radius) — not rounded
  - [ ] Send on `Cmd+Enter` (configurable)
  - [ ] History navigation with `Up/Down` arrows (when input is empty)
  - [ ] Character/token count indicator in `--text-tertiary`
  - [ ] Model selector dropdown in input bar
  - [ ] Disabled state when agent is processing:
    - [ ] Indeterminate glow progress bar (2px, accent gradient sweep) at top of main panel
    - [ ] Cancel button with ghost style
- [ ] Implement `AgentTabBar` component:
  - [ ] Horizontal tabs for multiple agents in workspace
  - [ ] Tab: agent name + status badge + close button
  - [ ] "+" button to create new agent
  - [ ] Tab drag-to-reorder
  - [ ] Right-click context menu: rename, duplicate, close

### 2.4 Right Panel

- [ ] Implement `RightPanel` component with tab navigation:
  - [ ] "Agents" tab — agent dashboard (Track 08 content)
  - [ ] "Notifications" tab — notification center (Track 07 content)
  - [ ] "Config" tab — workspace config (Track 09 content)
- [ ] Implement collapse/expand animation (slide right)
- [ ] Toggle with `Cmd+Shift+A`
- [ ] Remember last active tab

## 3. Keyboard Shortcuts System

- [ ] Implement `hooks/useKeyboardShortcuts.ts`:
  - [ ] Register global shortcuts via `react-hotkeys-hook`
  - [ ] Shortcut map (configurable, stored in settings):
    | Shortcut | Action |
    |----------|--------|
    | `Cmd+K` | Open command palette |
    | `Cmd+N` | New agent in current workspace |
    | `Cmd+1-9` | Switch workspace by position |
    | `Cmd+Shift+A` | Toggle right panel |
    | `Cmd+Shift+N` | Toggle notification center |
    | `Cmd+Up/Down` | Navigate between blocks |
    | `Cmd+F` | Search in current session |
    | `Cmd+Shift+F` | Global search across workspace |
    | `Cmd+Shift+C` | Collapse all blocks |
    | `Cmd+Enter` | Approve focused permission |
    | `Cmd+W` | Close current agent tab |
    | `Cmd+Tab` | Next agent tab |
    | `Cmd+Shift+Tab` | Previous agent tab |
- [ ] Implement shortcut conflict detection
- [ ] Show shortcuts in tooltips and command palette
- [ ] Handle platform differences (Cmd vs Ctrl on Windows/Linux)

## 4. Zustand Stores (Shell)

- [ ] Implement `stores/uiStore.ts`:
  - [ ] `sidebarExpanded: boolean`
  - [ ] `rightPanelOpen: boolean`
  - [ ] `rightPanelTab: 'agents' | 'notifications' | 'config'`
  - [ ] `panelSizes: { left: number, right: number }`
  - [ ] `theme: 'dark' | 'light' | 'system'`
  - [ ] `commandPaletteOpen: boolean`
- [ ] Implement `stores/workspaceStore.ts` (shell — filled by Track 06):
  - [ ] `workspaces: Workspace[]`
  - [ ] `activeWorkspaceId: string | null`
  - [ ] `loading: boolean`
- [ ] Implement `stores/agentStore.ts` (shell — filled by Track 08):
  - [ ] `agents: Map<workspaceId, Agent[]>`
  - [ ] `activeAgentId: string | null`

## 5. Tauri IPC Bridge (Frontend)

- [ ] Implement `lib/tauri.ts` — typed wrappers for all Tauri IPC commands:
  - [ ] Use `@tauri-apps/api/core` `invoke` with generics
  - [ ] Type-safe command definitions matching Rust IPC handlers
  - [ ] Error handling wrapper (parse Rust errors into typed frontend errors)
- [ ] Implement `lib/events.ts` — Tauri event listeners:
  - [ ] `listen<T>(event: string, handler: (payload: T) => void)`
  - [ ] Typed event definitions for all backend-emitted events
  - [ ] Auto-cleanup on component unmount (return unlisten function)
- [ ] Implement `hooks/useTauriCommand.ts` — React Query integration:
  - [ ] Wraps `invoke` in React Query's `useQuery`/`useMutation`
  - [ ] Automatic retry, loading states, error handling
  - [ ] Cache invalidation on relevant events

## Acceptance Criteria

- [ ] Three-panel layout renders correctly at all supported window sizes
- [ ] Sidebar shows workspace icons with correct status indicators
- [ ] All keyboard shortcuts work on macOS (Cmd) and Windows/Linux (Ctrl)
- [ ] Command palette opens and closes with Cmd+K
- [ ] Right panel toggles smoothly with animation
- [ ] Panel resize works with drag handles and respects min/max
- [ ] Theme switching (dark/light) works without flash
- [ ] All shared components render correctly in both themes
- [ ] Tauri IPC bridge correctly communicates with Rust backend
- [ ] No accessibility violations (keyboard navigation, ARIA labels, focus management)
- [ ] Layout remains stable at 1024x768 minimum window size
