# Track 09 — Settings & Configuration

> **Dependencies:** Track 02 (Rust Backend), Track 04 (Frontend Shell)
> **PRD Phase:** Phase 2 + Phase 4 (Week 18)
> **Owners:** Agent I

---

## 1. Settings Architecture

- [ ] Define settings namespace structure:
  ```
  global/          — app-wide settings
  ui/              — UI preferences
  notifications/   — notification preferences
  keybindings/     — keyboard shortcut overrides
  workspace:{id}/  — per-workspace overrides
  agent_defaults/  — default agent configuration
  ```
- [ ] Implement `lib/settings.ts` — typed settings access:
  ```typescript
  interface GlobalSettings {
    theme: 'dark' | 'light' | 'system';
    language: string;
    claudeCodePath: string;    // path to claude CLI binary
    defaultModel: string;
    maxConcurrentAgents: number;
    telemetryEnabled: boolean;
    autoUpdate: boolean;
    startMinimized: boolean;
    closeToTray: boolean;
  }
  ```
- [ ] Implement `hooks/useSetting.ts`:
  - [ ] `useSetting<T>(namespace, key, defaultValue)` — read/write a single setting
  - [ ] `useSettings(namespace)` — read all settings in a namespace
  - [ ] Auto-sync with Tauri backend on change
  - [ ] Optimistic update (update UI immediately, persist async)

## 2. Global Settings Panel

- [ ] Implement `settings/SettingsPage.tsx`:
  - [ ] Full-page or modal settings view
  - [ ] Open with gear icon in sidebar bottom or `Cmd+,`
  - [ ] Tabbed navigation:
    - [ ] General
    - [ ] Appearance
    - [ ] Notifications
    - [ ] Keyboard Shortcuts
    - [ ] Claude Code
    - [ ] About

### 2.1 General Tab

- [ ] Claude Code binary path (auto-detect + manual override)
  - [ ] "Detect" button to find `claude` in PATH
  - [ ] Manual path picker if not found
  - [ ] Validation: check binary exists and runs `--version`
- [ ] Default model selector (Opus / Sonnet / Haiku)
- [ ] Max concurrent agents (1-10, default 5)
- [ ] Telemetry opt-in/out (default: opt-out, explain what's collected)
- [ ] Auto-update toggle
- [ ] Start minimized to tray toggle
- [ ] Close to tray (vs quit) toggle
- [ ] Language selector (English only for MVP, infrastructure for i18n)

### 2.2 Appearance Tab

- [ ] Theme selector: Dark / Light / System
- [ ] Font family for code: dropdown with system monospace fonts
- [ ] Font size: slider (10-20px, default 13px)
- [ ] Sidebar: default collapsed/expanded
- [ ] Block density: Compact / Default / Comfortable (adjust padding)
- [ ] Show/hide elements:
  - [ ] Token counts on blocks
  - [ ] Timestamps on blocks
  - [ ] Agent model badge
- [ ] Custom theme JSON import (future — for community themes)
- [ ] Preview pane showing live changes

### 2.3 Notifications Tab

- [ ] Per-category toggles (OS notification, sound, in-app toast):
  | Category | OS Notification | Sound | Toast |
  |----------|----------------|-------|-------|
  | Permission Required | on | on | on |
  | Task Complete | on | off | on |
  | Error | on | off | on |
  | Progress Update | off | off | off |
  | Informational | off | off | off |
- [ ] DND schedule: enable/disable + time range picker
- [ ] Notification auto-dismiss timeout (seconds)
- [ ] Grouped notification threshold (how many before grouping)

### 2.4 Keyboard Shortcuts Tab

- [ ] Display all registered shortcuts in a table
- [ ] Each row: action description + current shortcut + edit button
- [ ] Edit: press new key combo to rebind
- [ ] Conflict detection: warn if combo already assigned
- [ ] "Reset to defaults" button
- [ ] Search/filter shortcuts by name
- [ ] Platform-aware display (Cmd vs Ctrl, Option vs Alt)

### 2.5 Claude Code Tab

- [ ] Default system prompt (textarea — sent with every new agent unless overridden)
- [ ] Default MCP servers (JSON editor for global MCP config)
- [ ] Default permission rules (always-allow list)
- [ ] Token budget defaults:
  - [ ] Default max tokens per agent
  - [ ] Warning threshold percentage
  - [ ] Action at limit: pause / terminate / warn only
- [ ] API key management:
  - [ ] Display if `ANTHROPIC_API_KEY` is set in environment
  - [ ] Option to set/override via Powter (encrypted storage)
  - [ ] Validation: test API key with a simple request

### 2.6 About Tab

- [ ] Powter version number
- [ ] Claude Code version (detected from binary)
- [ ] Tauri version
- [ ] OS and architecture
- [ ] "Check for updates" button
- [ ] Links: GitHub repo, docs, issues, changelog
- [ ] License: MIT
- [ ] Credits / contributors

## 3. Per-Workspace Settings

- [ ] Implement `workspace/WorkspaceConfig.tsx` (in right panel "Config" tab):
  - [ ] Inherit from global settings with override capability
  - [ ] Each setting shows: "Global default" or "Custom" indicator
  - [ ] "Reset to global" button per setting
  - [ ] Workspace-specific settings:
    - [ ] Default model (override global)
    - [ ] System prompt (override global)
    - [ ] MCP servers (extend or replace global)
    - [ ] Environment variables (encrypted key-value editor)
    - [ ] Permission rules (extend global)
    - [ ] Max concurrent agents (override global)
  - [ ] CLAUDE.md section (link to editor from Track 06)
  - [ ] Git information display (branch, remote, status)

## 4. Environment Variables Manager

- [ ] Implement `settings/EnvVarsEditor.tsx`:
  - [ ] Key-value pair list with add/remove
  - [ ] Value input masked by default (show/hide toggle)
  - [ ] Common variable suggestions (ANTHROPIC_API_KEY, etc.)
  - [ ] Import from `.env` file
  - [ ] Export as `.env` file
  - [ ] Validation: warn about common misconfigurations
  - [ ] Values encrypted in SQLite via Rust backend

## 5. MCP Server Configuration

- [ ] Implement `settings/McpServerConfig.tsx`:
  - [ ] JSON editor with syntax highlighting
  - [ ] Schema validation for MCP config format
  - [ ] "Test connection" button per server
  - [ ] Enable/disable toggle per server
  - [ ] Server status indicator (connected/disconnected/error)
  - [ ] Common server presets (file system, web search, etc.)
  - [ ] Per-workspace override (inherit from global + add/remove)

## 6. First-Run Wizard (Phase 4)

- [ ] Implement `settings/FirstRunWizard.tsx`:
  - [ ] Step 1: Welcome screen + MIT license acknowledgment
  - [ ] Step 2: Detect Claude Code installation
    - [ ] Auto-detect `claude` in PATH
    - [ ] If not found: link to install instructions
    - [ ] Verify installation with `claude --version`
  - [ ] Step 3: API key setup
    - [ ] Detect existing `ANTHROPIC_API_KEY` in environment
    - [ ] Option to enter key (encrypted storage)
    - [ ] Test key validity
  - [ ] Step 4: Create first workspace
    - [ ] Directory picker
    - [ ] Name input
    - [ ] Template selection
  - [ ] Step 5: Quick tour highlights
    - [ ] Workspace sidebar
    - [ ] Block view
    - [ ] Command palette (Cmd+K)
    - [ ] Agent tabs
  - [ ] "Skip setup" option at any step
  - [ ] Mark wizard as completed (don't show again)

## Acceptance Criteria

- [ ] Settings persist across app restarts
- [ ] Theme changes apply immediately without flash or reload
- [ ] Claude Code binary is auto-detected correctly on macOS, Windows, Linux
- [ ] Keyboard shortcuts can be customized without conflicts
- [ ] Per-workspace settings override global settings correctly
- [ ] Environment variables are encrypted at rest
- [ ] MCP server config validation catches invalid JSON
- [ ] First-run wizard guides new user through complete setup
- [ ] Settings page is keyboard-navigable
- [ ] All settings have sensible defaults (zero-config works)
- [ ] "Reset to defaults" restores all settings correctly
- [ ] Settings UI renders correctly in both themes
