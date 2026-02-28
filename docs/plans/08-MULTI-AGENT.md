# Track 08 — Multi-Agent System

> **Dependencies:** Track 03 (Claude Integration), Track 05 (Blocks), Track 06 (Workspaces)
> **PRD Phase:** Phase 3, Weeks 11-16
> **Owners:** Agent H

---

## 1. Agent Data Model

- [ ] Define types in `types/agents.ts`:
  ```typescript
  type AgentStatus =
    | 'idle'
    | 'running'
    | 'waiting_permission'
    | 'complete'
    | 'error'
    | 'paused';

  interface Agent {
    id: string;
    workspaceId: string;
    sessionId: string;
    name: string;
    model: string;
    status: AgentStatus;
    currentAction: string | null;
    startedAt: number;
    tokenUsage: { input: number; output: number };
    config: AgentConfig;
  }

  interface AgentConfig {
    model: string;
    systemPrompt: string | null;
    mcpServers: McpServerConfig[];
    allowedTools: string[] | null;
    maxTokenBudget: number | null;
    autoApproveRules: PermissionRule[];
  }
  ```

## 2. Agent Store

- [ ] Implement `stores/agentStore.ts` (full implementation):
  - [ ] `agents: Map<string, Agent>` — all agents indexed by ID
  - [ ] `activeAgentId: string | null` — currently viewed agent
  - [ ] `agentsByWorkspace(workspaceId)` — derived selector
  - [ ] `spawnAgent(workspaceId, config)` — IPC call to create agent
  - [ ] `terminateAgent(agentId)` — IPC call to terminate
  - [ ] `pauseAgent(agentId)` / `resumeAgent(agentId)`
  - [ ] `sendMessage(agentId, message)` — send prompt to agent
  - [ ] `setActiveAgent(agentId)` — switch viewed agent
  - [ ] `renameAgent(agentId, name)`
  - [ ] `getAgentTokenUsage(agentId)` — current token stats
- [ ] Subscribe to Tauri agent events:
  - [ ] `agent:status-change` → update agent status
  - [ ] `agent:message` → forward to block store
  - [ ] `agent:permission-request` → update status to `waiting_permission`
  - [ ] `agent:token-update` → update token counters
  - [ ] `agent:error` → update status to `error`

## 3. Agent Tab System

### 3.1 Tab Bar

- [ ] Implement `agents/AgentTabBar.tsx`:
  - [ ] Horizontal tab bar below workspace header
  - [ ] Each tab shows: agent name + status icon + close (x) button
  - [ ] Status icon colors:
    - [ ] Idle: gray circle
    - [ ] Running: green animated pulse
    - [ ] Waiting permission: amber flashing
    - [ ] Complete: green check
    - [ ] Error: red exclamation
    - [ ] Paused: blue pause icon
  - [ ] Active tab: highlighted background
  - [ ] "+" button at end of tab bar to create new agent
  - [ ] Drag-to-reorder tabs
  - [ ] Middle-click to close tab
  - [ ] Tab overflow: horizontal scroll with arrow buttons when many tabs

### 3.2 Tab Context Menu

- [ ] Right-click context menu on agent tab:
  - [ ] Rename agent
  - [ ] Duplicate agent (same config, new session)
  - [ ] Pause / Resume
  - [ ] Terminate
  - [ ] Move to split view
  - [ ] Close tab (with confirmation if running)

### 3.3 New Agent Dialog

- [ ] Implement `agents/NewAgentDialog.tsx`:
  - [ ] Agent name input (default: "Agent N" or based on task)
  - [ ] Model selector: Opus / Sonnet / Haiku
  - [ ] System prompt override (optional textarea)
  - [ ] MCP servers: inherit from workspace (with override option)
  - [ ] Token budget (optional number input)
  - [ ] Template selector (see section 7)
  - [ ] "Start with prompt" option — immediately send first prompt

### 3.4 Tab Keyboard Shortcuts

- [ ] `Cmd+N` — new agent tab
- [ ] `Cmd+W` — close current agent tab
- [ ] `Cmd+Tab` or `Ctrl+Tab` — next agent tab
- [ ] `Cmd+Shift+Tab` or `Ctrl+Shift+Tab` — previous agent tab
- [ ] `Cmd+Shift+1-9` — switch to agent tab by position

## 4. Agent Dashboard (Right Panel)

- [ ] Implement `agents/AgentDashboard.tsx` (in right panel "Agents" tab):
  - [ ] Header: "Agents" title + total running count
  - [ ] Agent list, one card per agent:
    - [ ] **Agent Name** (editable inline)
    - [ ] **Status** badge with color
    - [ ] **Current Action** text (e.g., "Editing src/auth.ts")
    - [ ] **Duration** since task started (live timer)
    - [ ] **Model** badge (Opus/Sonnet/Haiku)
    - [ ] **Token Usage** bar:
      - [ ] Visual bar: input tokens (blue) + output tokens (green)
      - [ ] Numeric: "12.4K / 50K tokens"
      - [ ] Warning color at 75%, danger at 90%
    - [ ] Quick actions: pause/resume, terminate, view (switch to tab)
  - [ ] Batch actions bar:
    - [ ] "Approve all pending" button (if any agents waiting)
    - [ ] "Pause all" / "Resume all"
    - [ ] "Terminate all" (with confirmation)
  - [ ] Sort options: by name, status, token usage, duration
  - [ ] Empty state when no agents running

## 5. Split View

### 5.1 Layout

- [ ] Implement `agents/SplitView.tsx`:
  - [ ] Horizontal split: 2 or 3 agent views side-by-side
  - [ ] Each pane shows agent's block view with its own scroll
  - [ ] Draggable dividers between panes
  - [ ] Equal width by default, adjustable
  - [ ] Minimum pane width: 400px
  - [ ] Auto-collapse to fewer panes if window too narrow

### 5.2 Split View Controls

- [ ] Toggle split view: `Cmd+Shift+S`
- [ ] Add agent to split: drag from tab bar or from dashboard "Move to split"
- [ ] Remove from split: drag back to tab bar or close button
- [ ] Select which agents to show in split view
- [ ] Optional: synchronized scrolling toggle (all panes scroll together)

### 5.3 Split View Header

- [ ] Each pane has mini-header: agent name + status + model
- [ ] Each pane has its own prompt input area
- [ ] Active pane indicator (border highlight)
- [ ] Click on pane to make it the active input target

## 6. Batch Permission Management

- [ ] Implement `agents/BatchPermissions.tsx`:
  - [ ] When 2+ agents are waiting for permissions:
    - [ ] Show a batch permission panel at top of main area
    - [ ] List all pending permissions grouped by agent
    - [ ] "Approve all" button
    - [ ] "Approve all for [agent]" per-agent button
    - [ ] Individual approve/deny per permission
  - [ ] Permission queue: display in order received
  - [ ] Auto-dismiss batch panel when all permissions resolved
- [ ] Implement permission auto-approve based on rules:
  - [ ] Rules stored per workspace (from Track 03)
  - [ ] Match tool name + optional pattern
  - [ ] Bypass UI when rule matches

## 7. Agent Templates

- [ ] Define template format in `types/agent-templates.ts`:
  ```typescript
  interface AgentTemplate {
    id: string;
    name: string;
    description: string;
    model: string;
    systemPrompt: string | null;
    mcpServers: McpServerConfig[];
    allowedTools: string[] | null;
    maxTokenBudget: number | null;
    icon: string;
  }
  ```
- [ ] Create built-in templates:
  - [ ] **Code Refactor** — Opus, system prompt focused on refactoring
  - [ ] **Test Writer** — Sonnet, prompt for writing tests
  - [ ] **Doc Generator** — Haiku, prompt for documentation
  - [ ] **Code Reviewer** — Sonnet, prompt for code review
  - [ ] **Bug Fixer** — Opus, prompt for debugging
  - [ ] **General** — Sonnet, no special prompt
- [ ] Implement `agents/AgentTemplateSelector.tsx`:
  - [ ] Grid of template cards in new agent dialog
  - [ ] Show template name, model, description
  - [ ] "Custom" option for blank config
- [ ] Save custom templates:
  - [ ] "Save as template" option in agent context menu
  - [ ] Store in SQLite (namespace: `agent_templates`)
  - [ ] Manage templates in settings

## 8. Agent Lifecycle Edge Cases

- [ ] Handle agent tab close while running:
  - [ ] Confirmation dialog: "Agent is still running. Terminate?"
  - [ ] Options: "Terminate", "Keep running in background", "Cancel"
- [ ] Handle workspace switch with running agents:
  - [ ] Agents continue running in background
  - [ ] Show indicator in sidebar (green dot)
  - [ ] Switching back restores agent view
- [ ] Handle app close with running agents:
  - [ ] Save agent state for recovery
  - [ ] On reopen: "You had N agents running. Reconnect?" (if processes still alive)
  - [ ] Graceful terminate if user chooses not to reconnect
- [ ] Handle agent reaching token budget:
  - [ ] Emit warning notification at threshold
  - [ ] Auto-pause at limit (configurable: pause or terminate)
  - [ ] Offer to continue with different model or increased budget

## Acceptance Criteria

- [ ] Can spawn 3+ agents simultaneously in one workspace
- [ ] Each agent has independent session, blocks, and scroll state
- [ ] Agent tabs show real-time status with color-coded indicators
- [ ] Agent dashboard shows all agents with live token usage and duration
- [ ] Split view shows 2-3 agents side-by-side with independent inputs
- [ ] Batch permissions: "Approve all" resolves all pending permissions
- [ ] Agent templates pre-configure model and system prompt correctly
- [ ] Closing a running agent shows confirmation dialog
- [ ] Switching workspaces preserves background agent state
- [ ] Tab keyboard shortcuts (Cmd+Tab, Cmd+N, Cmd+W) work correctly
- [ ] Token usage tracking updates in real-time (within 1s)
- [ ] No memory leaks when spawning/terminating many agents
- [ ] Split view handles window resize gracefully
