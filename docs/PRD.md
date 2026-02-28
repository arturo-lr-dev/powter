# POWTER

### The Agentic Workspace for Claude Code

> *Warp-inspired. Claude Code-native. Workspace-first. Open Source.*

---

**Product Requirements Document — v2.0**
**February 2026**

| Field | Value |
|---|---|
| Author | Arturo — LEGASINT SL |
| Status | Draft |
| License | MIT |
| Repository | `github.com/legasint/powter` |
| Target Platforms | macOS, Windows, Linux |

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Problem Statement & Opportunity](#2-problem-statement--opportunity)
3. [Product Vision & Positioning](#3-product-vision--positioning)
4. [Target Users & Personas](#4-target-users--personas)
5. [Core Features (MVP)](#5-core-features-mvp)
6. [Architecture & Technology Stack](#6-architecture--technology-stack)
7. [User Experience & Interface Design](#7-user-experience--interface-design)
8. [Claude Code Integration Strategy](#8-claude-code-integration-strategy)
9. [Development Roadmap](#9-development-roadmap)
10. [Success Metrics & KPIs](#10-success-metrics--kpis)
11. [Risk Analysis](#11-risk-analysis)
12. [Competitive Landscape](#12-competitive-landscape)
13. [Future Vision (Post-MVP)](#13-future-vision-post-mvp)

---

## 1. Executive Summary

Powter is an **open-source desktop application** that reimagines how developers interact with Claude Code. Inspired by how Warp transformed the traditional terminal into a modern development environment, Powter transforms Claude Code from a CLI tool into an intelligent, workspace-aware agentic environment.

Today, developers using Claude Code operate in a blind terminal: no workspaces, no visibility across multiple agents, no structured output, and no intelligent notifications. Powter solves this by wrapping Claude Code's CLI/SDK in a native desktop application that provides workspace management, block-based output rendering, multi-agent orchestration, and smart notification systems.

**One-line pitch:** *Warp, but purpose-built for Claude Code, with workspaces that Warp's agent mode doesn't offer — and fully open source.*

### Why Open Source

- **Trust:** Developers giving a tool access to their codebases and API keys need to audit the code. Closed-source is a non-starter for many power users.
- **Community:** Claude Code's ecosystem is growing fast. An open-source workspace tool attracts contributors who extend it for their own needs.
- **Differentiation:** Warp is closed source. This is a fundamental competitive advantage.
- **Extensibility:** Plugin system, custom block renderers, and agent adapters benefit from community contributions.
- **Longevity:** If LEGASINT stops maintaining it, the community can fork and continue.

### Key Value Propositions

| Capability | Without Powter | With Powter |
|---|---|---|
| Workspace Management | Manual terminal tabs, context lost between sessions | Persistent workspaces per project with saved state, CLAUDE.md, and history |
| Agent Visibility | Single terminal, can't see what's happening in parallel agents | Dashboard showing all active agents, their status, progress, and resource usage |
| Output Structure | Raw scrolling text output in terminal | Warp-style blocks grouping each prompt/response with navigation, search, and filtering |
| Notifications | Must watch terminal, miss completions when context-switching | Native OS notifications with smart grouping: task complete, errors, permission requests |
| Multi-Agent | One agent per terminal, manual window management | Parallel agents in named tabs within a workspace, with orchestration controls |

---

## 2. Problem Statement & Opportunity

### 2.1 The Problem

Claude Code is one of the most powerful agentic coding tools available. It reads codebases, edits files, runs commands, and integrates with development tools. However, its terminal-based interface creates significant friction for professional developers:

- **No Workspaces:** Developers working on multiple projects must juggle terminal tabs with no project context persistence. There's no concept of "switch to my e-commerce project" — you start fresh every time.

- **Blind Multi-Agent:** Running multiple Claude Code instances means multiple terminal windows with zero coordination. You can't see which agent is waiting for permission, which is done, or which hit an error.

- **Unstructured Output:** Terminal output is a linear scroll of text. Finding a specific response, comparing outputs, or navigating conversation history requires manual scrolling.

- **No Smart Notifications:** When a long-running task completes or Claude needs approval, you have to be watching the terminal. Context-switch to Slack or your browser and you miss it.

- **Token Waste:** Each Claude Code subprocess re-injects the full system prompt and configuration. Without isolation, turn 5 means 5× the same system prompt loaded, burning through token budgets.

### 2.2 The Opportunity

Warp proved that developers will pay for a better terminal experience (500K+ active users, TIME Best Inventions 2025). But Warp is a general-purpose terminal that added AI agents — it wasn't designed from the ground up for agentic coding workflows.

Powter's opportunity is to be the **purpose-built, open-source environment for Claude Code** — the same way Warp reimagined the terminal, Powter reimagines the Claude Code experience. The key differentiator is workspaces: Warp doesn't offer project-level workspace management unless you use their proprietary agent (Oz). Powter offers it natively, regardless of which agent you run.

---

## 3. Product Vision & Positioning

**Vision:** Make Claude Code feel like an IDE, not a terminal.

Powter is not a terminal emulator. It's not a shell. It's a native desktop application specifically designed to orchestrate, visualize, and manage Claude Code sessions. It wraps the Claude Code CLI/SDK and adds the layers that terminal-based interaction cannot provide: spatial organization (workspaces), visual structure (blocks), temporal awareness (notifications), and parallel execution (multi-agent).

### 3.1 Positioning Statement

> *For professional developers who use Claude Code daily, Powter is an open-source desktop workspace that transforms Claude Code from a CLI tool into an intelligent development environment. Unlike using Claude Code in a terminal (even Warp), Powter provides native workspaces, multi-agent dashboards, block-based navigation, and smart notifications — purpose-built for the agentic coding workflow.*

### 3.2 What Powter Is NOT

- Not a general-purpose terminal emulator (use Warp, iTerm2, or Alacritty for that)
- Not an IDE or code editor (use VS Code, Cursor, or JetBrains)
- Not a Claude API wrapper (it uses the Claude Code CLI/SDK, not raw API calls)
- Not locked to Anthropic only (architecture supports future agents like Codex, Gemini CLI)

---

## 4. Target Users & Personas

| Persona | Description | Pain Point | Powter Value |
|---|---|---|---|
| **Solo Power Dev** | Freelancer or indie dev using Claude Code 4+ hours/day across 2-3 projects | Constantly context-switching between projects, losing Claude Code session state | Workspaces that persist project context, CLAUDE.md, and conversation history |
| **Tech Lead** | Manages a team, uses Claude Code for architecture, reviews, and prototyping | Needs to run multiple agents (refactor + tests + docs) but can't see them all | Multi-agent dashboard with status, progress, and orchestration |
| **AI-First Developer** | Early adopter running Claude Code, Codex, and Gemini CLI | No unified environment for managing multiple AI coding agents | Unified workspace that can host different agents in tabs |
| **Remote Contractor** | Works across multiple client codebases with strict separation | Needs project isolation with different configs, API keys, and CLAUDE.md per client | Isolated workspaces with per-project configuration and secrets management |
| **OSS Contributor** | Developer who wants to improve their own tooling | Closed-source tools can't be customized or audited | Full source access, plugin system, and contribution-friendly architecture |

---

## 5. Core Features (MVP)

The MVP delivers four interconnected capabilities that address the primary pain points of using Claude Code in a terminal. Each feature is designed to work independently while creating compounding value when used together.

### 5.1 Workspaces

Workspaces are the foundational organizational unit of Powter. Each workspace maps to a project directory and maintains its own configuration, agent sessions, and history.

**Workspace Configuration:**

| Property | Description | Persistence |
|---|---|---|
| Name & Icon | User-defined workspace identity | Local storage |
| Root Directory | Project path for Claude Code's working directory | Local storage |
| CLAUDE.md | Project-specific instructions visible in Powter's UI and sent to agents | File system (`.claude/`) |
| Environment Variables | API keys, tokens, config per workspace | Encrypted local storage |
| Agent Sessions | Active and historical Claude Code sessions | Local SQLite + files |
| MCP Servers | Per-workspace MCP server configurations | JSON config per workspace |
| Git Integration | Auto-detect branch, show status in workspace header | Live from git |

**Workspace Behaviors:**

- **Quick Switcher (`Cmd+K`):** Fuzzy search across workspaces, recent sessions, and commands.
- **Workspace Sidebar:** Always-visible list of workspaces with status indicators (active agents count, errors, pending approvals).
- **Session Persistence:** Closing Powter preserves all session state. Reopening restores exactly where you left off, including scroll position.
- **Workspace Templates:** Predefined configurations for common setups (Next.js, Python ML, Rust CLI, etc.). Community-contributed via the repo.

### 5.2 Blocks (Structured Output)

Inspired by Warp's block system, Powter groups each Claude Code interaction into a navigable, searchable block. But Powter's blocks go further because they understand Claude Code's output semantics.

**Block Types:**

| Block Type | Content | Visual Treatment |
|---|---|---|
| Prompt Block | User's input/instruction to Claude Code | Dark background, monospace, with timestamp |
| Response Block | Claude's text response | Light background with syntax highlighting for code |
| File Edit Block | File modifications (read, write, edit) | Diff view with before/after, file path header |
| Command Block | Shell commands Claude executed | Terminal-style with exit code badge |
| Tool Use Block | MCP tool calls and results | Collapsible with tool name, params, and response |
| Error Block | Errors, failures, permission denials | Red accent border, error categorization |
| Permission Block | Permission requests requiring user approval | Highlighted with action buttons (Approve/Deny/Always) |

**Block Features:**

- **Block Navigation:** Arrow keys or `Cmd+Up/Down` to jump between blocks. Each block is a discrete unit.
- **Block Search:** `Cmd+F` searches within the current session; `Cmd+Shift+F` searches across all sessions in the workspace.
- **Block Collapse:** Collapse verbose output to see just prompts and summaries. Expand on demand.
- **Block Sharing:** Copy a block as formatted text, Markdown, or create a shareable link.
- **Block Pinning:** Pin important blocks (key decisions, architecture choices) for quick reference.

### 5.3 Smart Notifications

Powter's notification system is designed for developers who context-switch constantly. It uses native OS notifications with intelligent grouping and priority to ensure you never miss a critical event while avoiding notification fatigue.

**Notification Categories:**

| Priority | Category | Examples | Behavior |
|---|---|---|---|
| Critical | Permission Required | File write approval, command execution, MCP tool use | Persistent banner + OS notification + sound. Action buttons inline |
| High | Task Complete | Agent finished a multi-step task | OS notification + badge on workspace. Auto-dismiss after 10s |
| High | Error / Failure | Build failed, test error, API error | Persistent until acknowledged. Grouped by type |
| Medium | Progress Update | Agent is 50% through file edits, compiling | In-app indicator only. No OS notification unless opted in |
| Low | Informational | Session started, workspace synced | In-app log only. Visible in notification center |

**Notification Features:**

- **Do Not Disturb Mode:** Suppress all non-critical notifications. Only Permission Required breaks through.
- **Smart Grouping:** Multiple similar notifications collapse into "3 agents completed" instead of 3 separate alerts.
- **Notification Center:** Persistent in-app panel showing all notifications with filters and quick actions.
- **Quick Actions:** Approve permissions, retry failed commands, or jump to the relevant block directly from the notification.

### 5.4 Multi-Agent Dashboard

The multi-agent system allows running multiple Claude Code instances within a single workspace, with full visibility and basic orchestration. This is the feature that elevates Powter from a better terminal to an agentic workspace.

**Agent Panel:**

| Column | Description |
|---|---|
| Agent Name | User-defined label (e.g., "Refactoring Auth", "Writing Tests", "Docs Update") |
| Status | Running / Waiting for Approval / Complete / Error / Paused |
| Current Action | What the agent is doing right now (e.g., "Editing src/auth.ts") |
| Duration | Time elapsed since task started |
| Token Usage | Approximate tokens consumed in this session |
| Model | Which Claude model is being used (Opus/Sonnet/Haiku) |

**Multi-Agent Features:**

- **Agent Tabs:** Each agent runs in its own tab within the workspace. Click to switch, see its block history.
- **Split View:** View 2-3 agents side by side for monitoring parallel tasks.
- **Batch Permissions:** "Approve all pending" or per-agent permission management.
- **Agent Templates:** Save agent configurations (model, system prompt, allowed tools) as reusable templates.
- **Process Isolation:** Each agent runs as an isolated Claude Code subprocess with its own context, preventing token waste from shared state.

---

## 6. Architecture & Technology Stack

### 6.1 Stack

| Layer | Technology | Rationale |
|---|---|---|
| Desktop Framework | **Tauri 2.0** (Rust backend) | 3-10 MB installer vs 100+ MB Electron. Sub-500ms startup. Rust backend ideal for subprocess management, IPC, and file system ops. Security-first architecture for handling API keys |
| Frontend | **React 19 + TypeScript** | Rich ecosystem, strong typing, excellent for complex UI state management. Large contributor pool for OSS |
| Styling | **Tailwind CSS 4** | Rapid UI development, consistent design system, theme support |
| State Management | **Zustand + React Query** | Zustand for UI state (workspace, agent panels). React Query for async state (agent responses, notifications) |
| Local Storage | **SQLite** (via Tauri plugin) | Session history, workspace config, notification log. Efficient querying across sessions |
| Terminal Rendering | **xterm.js** (embedded) | For raw terminal output within blocks when needed. Proven in VS Code |
| Claude Code Integration | **Claude Agent SDK** (TS) + CLI subprocess | SDK for structured access. CLI subprocess as fallback with stream-json mode |
| IPC | **Tauri IPC** (Rust ↔ JS) | Type-safe commands between frontend and Rust backend |
| Build & CI | **GitHub Actions** | Cross-platform builds (macOS, Windows, Linux). Automated releases |
| Package Distribution | **GitHub Releases** + Homebrew + winget + AUR | Community-friendly distribution channels |

### 6.2 Why Tauri 2.0 over Electron

Powter needs to run alongside Claude Code, an IDE, a browser, and potentially other AI tools. Resource efficiency isn't optional — it's a hard requirement.

- **Memory:** 30-50 MB idle vs 150-300 MB for Electron. Critical when running multiple Claude Code subprocesses.
- **Startup:** Under 500ms vs 1-2 seconds. Powter should feel instant.
- **Binary Size:** ~5 MB vs 100+ MB. Faster downloads, CI/CD, and auto-updates.
- **Rust Backend:** Perfect for subprocess management, IPC, file watching, and concurrent operations needed for multi-agent orchestration.
- **Security:** Capability-based permission system. API keys and secrets handling benefits from Rust's memory safety.
- **OSS-friendly:** Tauri itself is open source (MIT). No licensing complications for an MIT-licensed product.

**Risk mitigation:** WebView inconsistencies across platforms (especially WebKit on macOS/Linux) will be addressed through a comprehensive cross-platform test matrix and CSS prefix management in CI.

### 6.3 High-Level Architecture

```
┌─────────────────────────────────────────────────────────┐
│                   PRESENTATION LAYER                     │
│         React 19 + TypeScript + Tailwind CSS             │
│                                                          │
│  ┌──────────┐  ┌──────────────────┐  ┌───────────────┐  │
│  │ Workspace │  │   Block Viewer   │  │  Agent Panel   │  │
│  │ Sidebar   │  │   + Input Area   │  │  + Notif Ctr   │  │
│  └──────────┘  └──────────────────┘  └───────────────┘  │
└─────────────────────┬───────────────────────────────────┘
                      │ Tauri IPC (type-safe commands)
┌─────────────────────┴───────────────────────────────────┐
│                   APPLICATION LAYER                      │
│                    Rust (Tauri Core)                      │
│                                                          │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────────┐  │
│  │   Workspace   │  │  Notification │  │  Permission    │  │
│  │   Manager     │  │  Router       │  │  Proxy         │  │
│  └──────────────┘  └──────────────┘  └───────────────┘  │
└─────────────────────┬───────────────────────────────────┘
                      │
┌─────────────────────┴───────────────────────────────────┐
│                  INFRASTRUCTURE LAYER                     │
│                    Rust (Tauri Core)                      │
│                                                          │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────────┐  │
│  │ Claude Code   │  │   SQLite      │  │  OS Notif +    │  │
│  │ Process Mgr   │  │   Storage     │  │  System Tray   │  │
│  └──────┬───────┘  └──────────────┘  └───────────────┘  │
│         │                                                │
│  ┌──────┴───────┐                                        │
│  │ Agent SDK     │  ← Node.js sidecar (stream-json)      │
│  │ Subprocess(es)│                                        │
│  └──────────────┘                                        │
└─────────────────────────────────────────────────────────┘
```

### 6.4 Claude Code Process Management

Each agent in Powter runs as a managed Claude Code subprocess. The Rust backend is responsible for:

- **Process Lifecycle:** Spawn, monitor, pause, resume, and terminate Claude Code processes.
- **Stream Parsing:** Parse Claude Code's stream-json output mode to extract structured events (text, tool_use, file_edit, permission_request).
- **Token Isolation:** Each subprocess starts with minimal config (`--system-prompt` on first turn only). No global config re-injection.
- **Permission Proxy:** Intercept permission requests from Claude Code, route to Powter's UI, and relay user decisions back.
- **Crash Recovery:** Detect subprocess crashes and offer restart with context preservation.

### 6.5 Repository Structure

```
powter/
├── .github/
│   ├── workflows/          # CI/CD: build, test, release
│   └── ISSUE_TEMPLATE/
├── src-tauri/              # Rust backend
│   ├── src/
│   │   ├── main.rs
│   │   ├── workspace/      # Workspace management
│   │   ├── agent/          # Claude Code process manager
│   │   ├── notification/   # OS notification bridge
│   │   ├── storage/        # SQLite operations
│   │   └── ipc/            # Tauri command handlers
│   ├── Cargo.toml
│   └── tauri.conf.json
├── src/                    # React frontend
│   ├── components/
│   │   ├── workspace/      # Sidebar, switcher, config
│   │   ├── blocks/         # Block types and renderers
│   │   ├── agents/         # Agent tabs, dashboard, split view
│   │   ├── notifications/  # Notification center, toasts
│   │   └── shared/         # Common UI components
│   ├── stores/             # Zustand stores
│   ├── hooks/              # Custom React hooks
│   ├── lib/                # Utilities, types, constants
│   └── App.tsx
├── docs/                   # Documentation
│   ├── PRD.md              # This document
│   ├── ARCHITECTURE.md
│   ├── CONTRIBUTING.md
│   └── PLUGIN_API.md
├── LICENSE                 # MIT
├── README.md
├── package.json
└── CHANGELOG.md
```

---

## 7. User Experience & Interface Design

### 7.1 Layout Structure

| Zone | Content | Width |
|---|---|---|
| Left Sidebar | Workspace list, quick switcher trigger, settings | 48-64px (icon-only, expandable to 240px) |
| Main Panel | Active agent's block view with input area at bottom | Flexible (fills remaining space) |
| Right Panel (toggle) | Agent dashboard, notification center, or workspace config | 280-360px (collapsible) |

### 7.2 Design Principles

- **Dark-first:** Default dark theme optimized for long coding sessions. Light theme available. Community themes via JSON config.
- **Information Density:** Show maximum useful information without clutter. Every pixel earns its place.
- **Keyboard-First:** Every action accessible via keyboard. `Cmd+K` command palette for discovery.
- **Progressive Disclosure:** Simple by default, powerful on demand. Blocks collapse, panels toggle, details expand.
- **Speed:** 60fps animations, instant workspace switching, zero perceptible lag on navigation.

### 7.3 Key Interactions

| Action | Shortcut | Behavior |
|---|---|---|
| Quick Switcher | `Cmd+K` | Fuzzy search: workspaces, sessions, commands, agents |
| New Agent | `Cmd+N` | Create new agent tab in current workspace |
| Switch Workspace | `Cmd+1-9` | Jump to workspace by position |
| Toggle Agent Panel | `Cmd+Shift+A` | Show/hide multi-agent dashboard |
| Toggle Notifications | `Cmd+Shift+N` | Show/hide notification center |
| Block Navigation | `Cmd+Up/Down` | Jump between blocks in current session |
| Search in Session | `Cmd+F` | Search within current agent's blocks |
| Global Search | `Cmd+Shift+F` | Search across all sessions in workspace |
| Collapse All Blocks | `Cmd+Shift+C` | Collapse all response blocks to summaries |
| Approve Permission | `Cmd+Enter` | Approve focused permission request |

---

## 8. Claude Code Integration Strategy

### 8.1 Integration Approach

Powter integrates with Claude Code through two complementary methods:

| Method | When to Use | Advantages | Limitations |
|---|---|---|---|
| Claude Agent SDK | Interactive sessions, multi-turn conversations, tool orchestration | Structured message access, hooks system, permission control, async-first | Requires Node.js runtime, SDK still early (v0.1.x) |
| CLI Subprocess (stream-json) | Background tasks, headless operations, long-running automation | Full CLI power, session continuity, proven stability | Output parsing required, token waste without isolation |

### 8.2 SDK Integration Flow

1. User types prompt in React frontend
2. Frontend sends prompt via Tauri IPC to Rust backend
3. Rust backend relays to Node.js sidecar running Claude Agent SDK
4. SDK streams messages back through sidecar → Rust → IPC → React
5. React renders each message as a typed Block (text, file_edit, tool_use, etc.)
6. Permission requests pause the stream and surface as notification + inline action

### 8.3 Process Isolation Strategy

Token waste is a known problem with Claude Code subprocesses (up to ~50K tokens/turn without isolation). Powter implements a 4-layer isolation strategy:

- **Layer 1 — Config Isolation:** Each agent uses `--system-prompt` on first turn only, overriding global `~/.claude/` config.
- **Layer 2 — MCP Isolation:** Per-agent MCP server list. Only load tools the specific agent needs.
- **Layer 3 — Persistent Process:** Use stream-json mode to keep the process alive. System prompt sent once, messages through stdin.
- **Layer 4 — Context Budget:** Track token usage per agent. Alert when approaching limits. Auto-compact via Claude Code's internal compaction.

---

## 9. Development Roadmap

The development is structured in 4 phases over approximately 20 weeks, with each phase delivering a usable increment. Community contributions are welcome from Phase 2 onward.

### Phase 1: Foundation (Weeks 1-5)

*Goal: Working desktop app with single workspace and single agent, block-based output.*

| Week | Deliverable | Details |
|---|---|---|
| 1-2 | Project scaffold + Tauri setup | Tauri 2.0 + React + TS + Tailwind. CI pipeline for macOS/Windows/Linux. Basic window with three-panel layout shell |
| 3 | Claude Code integration (single agent) | Spawn Claude Code via SDK/CLI. Parse stream-json output. Render as basic blocks in main panel |
| 4 | Block system v1 | Prompt/Response/Error blocks with syntax highlighting. Block navigation (`Cmd+Up/Down`). Basic collapse/expand |
| 5 | Single workspace | Workspace creation with directory picker. Session persistence in SQLite. CLAUDE.md editor. Basic workspace sidebar |

**Exit Criteria:** A developer can open Powter, create a workspace pointing to a project, have a Claude Code conversation, and see structured block output. Closing and reopening preserves the session.

### Phase 2: Multi-Workspace + Notifications (Weeks 6-10)

*Goal: Multiple workspaces with smart notifications and polished UX. Open for community contributions.*

| Week | Deliverable | Details |
|---|---|---|
| 6-7 | Multi-workspace management | Multiple workspaces in sidebar. Quick switcher (`Cmd+K`). Per-workspace config. Workspace templates |
| 8 | Notification system | OS-native notifications via Tauri plugin. Notification categories and priorities. In-app notification center |
| 9 | Permission UX | Permission request interception. Inline approve/deny. Batch permissions. "Always allow" rules per workspace |
| 10 | Block system v2 | Block search, pinning, sharing. File edit blocks with diff view. Code syntax highlighting. Copy as Markdown |

**Exit Criteria:** Developer can manage 3+ workspaces, switch instantly between them, receive OS notifications when agents need attention, and approve permissions without switching context.

### Phase 3: Multi-Agent (Weeks 11-16)

*Goal: Run multiple Claude Code agents per workspace with dashboard visibility.*

| Week | Deliverable | Details |
|---|---|---|
| 11-12 | Agent tab system | Multiple agent tabs per workspace. Spawn/terminate agents. Independent session per agent |
| 13-14 | Agent dashboard | Right panel showing all agents' status, current action, token usage. Real-time updates |
| 15 | Split view | Side-by-side agent views (2-3 agents). Synchronized scrolling option |
| 16 | Process isolation | 4-layer isolation implementation. Token usage tracking. Config isolation per agent. Agent templates |

**Exit Criteria:** Developer can run 3 agents simultaneously (e.g., refactor + tests + docs), see all their statuses in the dashboard, and manage permissions across all agents.

### Phase 4: Polish & Launch (Weeks 17-20)

*Goal: Production-ready v1.0 release with community infrastructure.*

| Week | Deliverable | Details |
|---|---|---|
| 17 | Auto-update + distribution | Tauri's built-in updater. Code signing for macOS/Windows. GitHub Releases + Homebrew + winget + AUR |
| 18 | Onboarding + settings | First-run wizard (install Claude Code if missing, select directory). Global settings. Theme support (community themes) |
| 19 | Performance optimization | Startup time < 500ms. Memory profiling. Large session handling (10K+ blocks). Stress testing |
| 20 | v1.0 release | README, CONTRIBUTING.md, docs site. GitHub Discussions enabled. First stable release |

---

## 10. Success Metrics & KPIs

| Metric | Target (3 months post-launch) | Measurement |
|---|---|---|
| GitHub Stars | 2,000+ | GitHub API |
| Contributors | 20+ (outside core team) | GitHub insights |
| Daily Active Users | 500+ | Opt-in telemetry |
| Session Length | > 60 min avg per day | Local analytics |
| Workspace Utilization | Avg 2.5+ workspaces per user | Local analytics |
| Multi-Agent Usage | 40%+ of sessions use 2+ agents | Local analytics |
| Notification Engagement | > 80% of permissions handled within 30s | Event tracking |
| Startup Time | < 500ms (P95) | Performance telemetry |
| Memory Usage | < 100 MB with 3 active agents | Performance telemetry |
| Crash Rate | < 0.5% of sessions | Crash reporting |

---

## 11. Risk Analysis

| Risk | Impact | Probability | Mitigation |
|---|---|---|---|
| Claude Code SDK changes/breaks | High | Medium | Abstract SDK behind internal interface. Support both SDK and CLI fallback. Pin SDK versions per release |
| WebView inconsistencies (Tauri) | Medium | High | Cross-platform CI test matrix. CSS prefix automation. Feature detection for critical APIs |
| Token cost explosion with multi-agent | High | Medium | 4-layer isolation. Real-time token dashboard. Budget alerts. Model downgrade suggestions |
| Warp adds Claude Code-native workspaces | High | Low | Move fast. Depth in Claude Code > Warp's breadth. Open source community moat |
| Anthropic releases official GUI | Critical | Low | Position as power-user tool. Extensibility > official simplicity. Plugin system |
| Tauri 2.0 ecosystem immaturity | Medium | Medium | Rely on core Tauri plugins. Contribute fixes upstream. Active in Tauri Discord |
| OSS maintenance burden | Medium | Medium | Clear CONTRIBUTING.md. Issue templates. CI automation. Modular architecture for independent contributions |

---

## 12. Competitive Landscape

| Product | Approach | Workspaces | Multi-Agent | Open Source | Powter Advantage |
|---|---|---|---|---|---|
| **Warp 2.0** | General terminal + Oz agent | Only with Oz | Yes (generic) | No | Purpose-built for Claude Code, OSS, no vendor lock-in |
| **VS Code + Claude Extension** | IDE panel integration | IDE workspaces | Limited | Partial | Dedicated UX, not constrained by IDE panel |
| **Claude Desktop App** | Chat interface with Code tab | None | Web-based parallel | No | Desktop-native, multi-agent dashboard, workspace isolation |
| **Terminal (raw)** | Direct CLI | None | Manual tabs | N/A | Everything: blocks, notifications, workspaces, dashboards |
| **Custom scripts/wrappers** | DIY | Ad hoc | Ad hoc | Varies | Polished product vs fragile scripts |

---

## 13. Future Vision (Post-MVP)

### 13.1 Agent Orchestration (v2)

- **Agent Chains:** Define sequential workflows (Agent A refactors → Agent B writes tests → Agent C updates docs).
- **Shared Context:** Agents can reference each other's outputs within a workspace.
- **Budget Orchestrator:** Auto-route tasks to optimal models (Haiku for simple, Sonnet for medium, Opus for complex).

### 13.2 Multi-Provider Agent Support (v2)

- **Codex Integration:** Run OpenAI's Codex alongside Claude Code in the same workspace.
- **Gemini CLI Integration:** Google's agent as another tab option.
- **Agent Comparison:** Give the same task to multiple agents, compare outputs side by side.

### 13.3 Team & Collaboration (v3)

- **Shared Workspaces:** Team members see the same workspace, shared agent history.
- **Block Sharing:** Share specific blocks or sessions via link.
- **Template Marketplace:** Community-shared workspace templates, agent configs, and CLAUDE.md patterns.

### 13.4 Intelligence Layer (v3)

- **Session Analytics:** Token usage trends, task completion rates, cost projections.
- **Smart Suggestions:** Based on workspace context, suggest which model to use, which agents to spawn.
- **MCP Marketplace:** Discover and install MCP servers directly from Powter's interface.

### 13.5 Plugin System (v2)

- **Custom Block Renderers:** Community-built renderers for specific output types (charts, diagrams, previews).
- **Agent Adapters:** Standardized interface for adding new AI coding agents.
- **Theme Engine:** JSON-based themes with full color customization.
- **Hook System:** Pre/post hooks for agent actions (lint before commit, notify Slack on completion).

---

*POWTER PRD v2.0 — LEGASINT SL — MIT License — February 2026*