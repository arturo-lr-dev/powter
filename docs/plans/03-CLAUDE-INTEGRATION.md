# Track 03 — Claude Code Integration

> **Dependencies:** Track 01 (Scaffold), Track 02 (Rust Backend)
> **PRD Phase:** Phase 1, Week 3 + Phase 3 for isolation
> **Owners:** Agent C

---

## 1. Claude Code Process Manager

### 1.1 Process Lifecycle

- [ ] Implement `agent/mod.rs` — public API
- [ ] Implement `agent/process_manager.rs`:
  - [ ] `spawn_agent(config: AgentConfig)` — start a Claude Code subprocess
  - [ ] `terminate_agent(agent_id)` — graceful shutdown (SIGTERM → timeout → SIGKILL)
  - [ ] `pause_agent(agent_id)` — suspend stdin, buffer output
  - [ ] `resume_agent(agent_id)` — resume stdin, flush buffer
  - [ ] `list_agents()` — return all running agents with status
  - [ ] `get_agent_status(agent_id)` — detailed status (pid, uptime, token usage, current action)
- [ ] Define `AgentConfig` struct:
  ```rust
  struct AgentConfig {
      workspace_id: String,
      name: String,
      model: String,          // "opus", "sonnet", "haiku"
      system_prompt: Option<String>,
      working_directory: PathBuf,
      env_vars: HashMap<String, String>,
      mcp_servers: Vec<McpServerConfig>,
      allowed_tools: Option<Vec<String>>,
      max_tokens: Option<u64>,
  }
  ```
- [ ] Implement process health monitoring (heartbeat, memory usage)
- [ ] Implement crash detection and recovery:
  - [ ] Detect unexpected process exit
  - [ ] Preserve last known state
  - [ ] Offer restart with context (emit event to frontend)
- [ ] Implement concurrent agent limit (configurable, default 5)

### 1.2 Subprocess Communication

- [ ] Implement `agent/subprocess.rs`:
  - [ ] Spawn Claude Code CLI with `--output-format stream-json` flag
  - [ ] Set up stdin/stdout/stderr pipes
  - [ ] Write user prompts to stdin as JSON
  - [ ] Read stream-json events from stdout
  - [ ] Capture stderr for error reporting
- [ ] Handle process environment:
  - [ ] Inject workspace-specific env vars
  - [ ] Set `CLAUDE_CODE_DIRECTORY` to workspace root
  - [ ] Pass `--model` flag from agent config
  - [ ] Pass `--system-prompt` on first message only (Layer 1 isolation)
- [ ] Implement stdin message queue (buffer prompts while agent is processing)

## 2. Stream Parser

### 2.1 Event Types

- [ ] Implement `agent/stream_parser.rs`:
  - [ ] Parse JSON lines from Claude Code's stream-json output
  - [ ] Define Rust enums for all event types:
    ```rust
    enum ClaudeEvent {
        AssistantMessage { content: Vec<ContentBlock> },
        ToolUse { tool_name: String, tool_input: Value, tool_use_id: String },
        ToolResult { tool_use_id: String, content: String, is_error: bool },
        PermissionRequest { tool_name: String, description: String, request_id: String },
        SystemMessage { message: String },
        Error { error_type: String, message: String },
        TokenUsage { input_tokens: u64, output_tokens: u64 },
        SessionStart { session_id: String },
        SessionEnd { reason: String },
    }
    ```
  - [ ] Handle `ContentBlock` variants: `Text`, `CodeBlock`, `ThinkingBlock`
- [ ] Implement robust error handling for malformed JSON lines
- [ ] Implement buffering for partial JSON lines (split across reads)
- [ ] Add event timestamp injection on parse

### 2.2 Event Router

- [ ] Implement `agent/event_router.rs`:
  - [ ] Route parsed events to appropriate handlers
  - [ ] `AssistantMessage` → Create block in SQLite + emit to frontend
  - [ ] `ToolUse` → Create tool_use block + emit
  - [ ] `ToolResult` → Update tool_use block with result
  - [ ] `PermissionRequest` → Create permission block + emit notification + pause stream
  - [ ] `Error` → Create error block + emit notification
  - [ ] `TokenUsage` → Update session token counters
- [ ] Implement event buffering for batch block creation (debounce 100ms)

## 3. Permission Proxy

- [ ] Implement `agent/permission_proxy.rs`:
  - [ ] Intercept permission request events from stream
  - [ ] Emit Tauri event `agent:permission-request` to frontend
  - [ ] Block stream processing until user responds
  - [ ] Accept user decision (approve/deny/always-allow)
  - [ ] Send response back to Claude Code stdin
  - [ ] Implement "Always Allow" rules storage per workspace:
    ```rust
    struct PermissionRule {
        workspace_id: String,
        tool_name: String,
        pattern: Option<String>,  // e.g., "src/**" for file paths
        action: PermissionAction,  // Allow, Deny
    }
    ```
  - [ ] Check rules before prompting user (auto-approve matching rules)
- [ ] Implement permission request timeout (configurable, default 5 minutes)
- [ ] Implement batch permission approval (approve all pending for an agent)

## 4. IPC Commands for Agent Management

- [ ] Implement `ipc/agent_commands.rs`:
  - [ ] `#[tauri::command] spawn_agent`
  - [ ] `#[tauri::command] terminate_agent`
  - [ ] `#[tauri::command] pause_agent`
  - [ ] `#[tauri::command] resume_agent`
  - [ ] `#[tauri::command] list_agents`
  - [ ] `#[tauri::command] get_agent_status`
  - [ ] `#[tauri::command] send_message` — send user prompt to agent
  - [ ] `#[tauri::command] respond_permission` — approve/deny a permission request
  - [ ] `#[tauri::command] set_permission_rule` — create always-allow/deny rule
- [ ] Define Tauri events for frontend subscriptions:
  - [ ] `agent:message` — new block/content from agent
  - [ ] `agent:permission-request` — permission needed
  - [ ] `agent:status-change` — agent state changed
  - [ ] `agent:error` — agent error
  - [ ] `agent:token-update` — token usage update

## 5. Node.js Sidecar (Agent SDK)

- [ ] Create `sidecar/` directory for Node.js Agent SDK bridge
- [ ] Implement `sidecar/index.ts`:
  - [ ] Import `@anthropic-ai/claude-agent-sdk`
  - [ ] Accept configuration via command-line args or stdin JSON
  - [ ] Create Claude agent session
  - [ ] Stream messages to stdout as JSON lines
  - [ ] Read user input from stdin
  - [ ] Handle permission callbacks
- [ ] Configure Tauri sidecar in `tauri.conf.json`
- [ ] Implement fallback: if SDK unavailable, use CLI subprocess
- [ ] Add SDK version detection and compatibility check
- [ ] Package sidecar Node.js script with the app bundle

## 6. Process Isolation (Phase 3 — 4 Layers)

### Layer 1 — Config Isolation
- [ ] Send `--system-prompt` only on first turn per agent
- [ ] Override global `~/.claude/` config with workspace-specific config
- [ ] Isolate `CLAUDE.md` per workspace (already done in workspace manager)

### Layer 2 — MCP Isolation
- [ ] Pass per-agent MCP server list via `--mcp-config`
- [ ] Only load MCP servers the specific agent needs
- [ ] Validate MCP configs before spawning agent

### Layer 3 — Persistent Process
- [ ] Keep Claude Code process alive between messages using stream-json mode
- [ ] System prompt sent once on first message
- [ ] Subsequent messages via stdin without re-sending system prompt
- [ ] Handle process reconnection if connection drops

### Layer 4 — Context Budget
- [ ] Track cumulative token usage per agent (input + output)
- [ ] Emit warning events at 50%, 75%, 90% of configured budget
- [ ] Implement `max_tokens` limit per agent
- [ ] Detect and relay Claude Code's internal context compaction events
- [ ] Suggest model downgrade when approaching budget (e.g., Opus → Sonnet)

## Acceptance Criteria

- [ ] Can spawn a Claude Code subprocess and receive stream-json output
- [ ] Stream parser correctly handles all event types without data loss
- [ ] Permission requests pause the stream and resume after user decision
- [ ] Multiple agents can run simultaneously (3+ per workspace)
- [ ] Agent crash is detected within 1 second and user is notified
- [ ] Token usage is tracked accurately (within 5% of actual)
- [ ] Process isolation prevents system prompt duplication across turns
- [ ] Integration tests pass with mocked Claude Code subprocess
- [ ] Sidecar SDK bridge works as alternative to CLI subprocess
