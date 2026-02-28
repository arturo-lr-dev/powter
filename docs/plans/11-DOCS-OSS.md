# Track 11 — Documentation & Open Source

> **Dependencies:** Track 01 (Scaffold)
> **PRD Phase:** All phases (continuous)
> **Owners:** Agent K

---

## 1. Repository Essentials

### 1.1 README.md

- [ ] Project banner/logo (if available)
- [ ] One-line description: "The Agentic Workspace for Claude Code"
- [ ] Feature highlights (4 pillars: Workspaces, Blocks, Notifications, Multi-Agent)
- [ ] Screenshot/GIF showing the app
- [ ] Quick start:
  ```
  # Install
  brew install powter  # macOS
  # or download from GitHub Releases

  # Run
  powter
  ```
- [ ] Prerequisites section (Claude Code installed, API key)
- [ ] Build from source instructions
- [ ] Link to docs, contributing guide, license
- [ ] Badges: CI status, license, latest release, Discord/community link

### 1.2 LICENSE

- [ ] MIT License with LEGASINT SL copyright

### 1.3 CHANGELOG.md

- [ ] Follow [Keep a Changelog](https://keepachangelog.com/) format
- [ ] Sections: Added, Changed, Deprecated, Removed, Fixed, Security
- [ ] Initial entry for v0.1.0-alpha

### 1.4 CODE_OF_CONDUCT.md

- [ ] Adopt Contributor Covenant v2.1
- [ ] Include enforcement contact information

### 1.5 SECURITY.md

- [ ] Security policy
- [ ] How to report vulnerabilities (private disclosure)
- [ ] Supported versions table
- [ ] PGP key or security email for reports

## 2. Contributing Guide

### 2.1 CONTRIBUTING.md

- [ ] Welcome message for new contributors
- [ ] Development setup instructions:
  - [ ] Prerequisites (Rust, Node.js, platform-specific deps)
  - [ ] Clone and install
  - [ ] Run in dev mode
  - [ ] Run tests
- [ ] Contribution workflow:
  - [ ] Fork → Branch → Code → Test → PR
  - [ ] Branch naming: `track-XX/feature-name`
  - [ ] Commit conventions (Conventional Commits)
  - [ ] PR requirements (tests, lint, description)
- [ ] Code style guide:
  - [ ] Rust: follow `rustfmt` and `clippy` defaults
  - [ ] TypeScript: follow ESLint config
  - [ ] Component patterns (functional, hooks-based)
- [ ] Architecture overview (brief, link to ARCHITECTURE.md)
- [ ] Track system explanation (how tracks map to features)
- [ ] Where to find "good first issues"
- [ ] How to ask for help (GitHub Discussions, issues)

### 2.2 Developer Certificate of Origin

- [ ] Require DCO sign-off on commits (via GitHub App or CI check)
- [ ] Document DCO requirement in CONTRIBUTING.md

## 3. Architecture Documentation

### 3.1 ARCHITECTURE.md

- [ ] High-level architecture diagram (from PRD section 6.3)
- [ ] Layer descriptions:
  - [ ] Presentation Layer (React + Tailwind)
  - [ ] Application Layer (Tauri IPC)
  - [ ] Infrastructure Layer (Rust backend)
- [ ] Data flow diagrams:
  - [ ] User prompt → block rendering
  - [ ] Permission request flow
  - [ ] Notification flow
  - [ ] Workspace switching
- [ ] Module descriptions:
  - [ ] `workspace/` — workspace management
  - [ ] `agent/` — Claude Code process management
  - [ ] `storage/` — SQLite persistence
  - [ ] `notification/` — OS notification bridge
  - [ ] `ipc/` — Tauri command handlers
- [ ] Frontend architecture:
  - [ ] Component hierarchy
  - [ ] State management (Zustand stores + React Query)
  - [ ] IPC bridge pattern
- [ ] Database schema (ERD diagram)
- [ ] Key design decisions and trade-offs:
  - [ ] Why Tauri over Electron
  - [ ] Why Zustand over Redux
  - [ ] Why SQLite over file-based storage
  - [ ] Process isolation strategy rationale

## 4. GitHub Templates & Automation

### 4.1 Issue Templates

- [ ] Bug report template (`.github/ISSUE_TEMPLATE/bug_report.yml`):
  - [ ] Description
  - [ ] Steps to reproduce
  - [ ] Expected vs actual behavior
  - [ ] OS, Powter version, Claude Code version
  - [ ] Screenshots/logs
- [ ] Feature request template (`.github/ISSUE_TEMPLATE/feature_request.yml`):
  - [ ] Problem description
  - [ ] Proposed solution
  - [ ] Alternatives considered
  - [ ] Track reference (if applicable)
- [ ] Good first issue template (`.github/ISSUE_TEMPLATE/good_first_issue.yml`):
  - [ ] Clear description
  - [ ] Acceptance criteria
  - [ ] Suggested approach
  - [ ] Relevant files/modules

### 4.2 PR Template

- [ ] `.github/PULL_REQUEST_TEMPLATE.md`:
  - [ ] Description of changes
  - [ ] Related issue(s)
  - [ ] Track reference
  - [ ] Type of change (bug fix, feature, refactor, docs, test)
  - [ ] Checklist:
    - [ ] Tests added/updated
    - [ ] Linting passes
    - [ ] Documentation updated
    - [ ] Screenshots (for UI changes)
    - [ ] Breaking changes noted

### 4.3 GitHub Labels

- [ ] Create label set:
  - [ ] `track:01-scaffold` through `track:12-distribution`
  - [ ] `type:bug`, `type:feature`, `type:refactor`, `type:docs`, `type:test`
  - [ ] `priority:critical`, `priority:high`, `priority:medium`, `priority:low`
  - [ ] `status:ready`, `status:in-progress`, `status:blocked`, `status:review`
  - [ ] `platform:macos`, `platform:windows`, `platform:linux`
  - [ ] `good first issue`, `help wanted`
- [ ] Create label automation script (using GitHub CLI or Actions)

### 4.4 GitHub Actions Automations

- [ ] Auto-label PRs based on changed files (track detection)
- [ ] Auto-assign reviewers based on track ownership
- [ ] Stale issue/PR bot (90 days warning, 120 days close)
- [ ] Release drafter (auto-generate release notes from PRs)

## 5. CLAUDE.md (Project Root)

- [ ] Write comprehensive `CLAUDE.md` for Claude Code agents working on Powter:
  - [ ] Project overview and structure
  - [ ] Tech stack summary
  - [ ] Development commands (`npm run dev`, `cargo test`, etc.)
  - [ ] Code conventions and patterns
  - [ ] File organization rules
  - [ ] Common pitfalls and how to avoid them
  - [ ] Links to relevant docs (ARCHITECTURE.md, track plans)

## 6. API Documentation

### 6.1 IPC Command Reference

- [ ] Document all Tauri IPC commands:
  - [ ] Command name
  - [ ] Input parameters (TypeScript types)
  - [ ] Return type
  - [ ] Error cases
  - [ ] Example usage
- [ ] Auto-generate from Rust doc comments where possible

### 6.2 Plugin API (Placeholder for v2)

- [ ] PLUGIN_API.md — document extension points:
  - [ ] Custom block renderers
  - [ ] Agent adapters
  - [ ] Theme format specification
  - [ ] Hook system
  - [ ] MCP server integration
- [ ] Mark as "Draft — Coming in v2"

## 7. Community Infrastructure

- [ ] Enable GitHub Discussions:
  - [ ] Categories: General, Ideas, Q&A, Show & Tell
  - [ ] Welcome post with project vision
- [ ] Create project boards (GitHub Projects):
  - [ ] "MVP Roadmap" with columns per Phase
  - [ ] "Current Sprint" for active work
- [ ] Add GitHub Sponsors or Open Collective (optional)
- [ ] Create community chat link (Discord or Zulip) — placeholder in README

## Acceptance Criteria

- [ ] README provides clear quick start for first-time users
- [ ] CONTRIBUTING.md enables a new developer to set up and contribute within 30 minutes
- [ ] ARCHITECTURE.md explains the system well enough for informed code reviews
- [ ] All issue and PR templates are functional on GitHub
- [ ] GitHub labels cover all tracks and common categories
- [ ] CLAUDE.md enables Claude Code agents to work effectively on the codebase
- [ ] CI automations (labeling, review assignment) work correctly
- [ ] Documentation is free of broken links
- [ ] All docs pass spell check
