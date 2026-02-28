# Track 01 — Scaffold & Infrastructure

> **Dependencies:** None (first track to execute)
> **PRD Phase:** Phase 1, Weeks 1-2
> **Owners:** Agent A

---

## 1. Tauri 2.0 Project Setup

- [ ] Initialize Tauri 2.0 project with `create-tauri-app`
- [ ] Configure `tauri.conf.json` with app metadata (name: "Powter", identifier, version)
- [ ] Set Tauri window defaults (min size 1024x768, title, dark titlebar)
- [ ] Configure Tauri permissions/capabilities for required APIs:
  - [ ] `fs` — file system access for workspace directories
  - [ ] `shell` — subprocess spawning for Claude Code
  - [ ] `notification` — OS native notifications
  - [ ] `dialog` — directory picker for workspace creation
  - [ ] `os` — platform detection
  - [ ] `process` — process management
  - [ ] `clipboard` — block copy functionality
  - [ ] `global-shortcut` — keyboard shortcuts
- [ ] Configure Tauri plugins in `Cargo.toml`:
  - [ ] `tauri-plugin-sql` (SQLite)
  - [ ] `tauri-plugin-notification`
  - [ ] `tauri-plugin-dialog`
  - [ ] `tauri-plugin-os`
  - [ ] `tauri-plugin-process`
  - [ ] `tauri-plugin-clipboard-manager`
  - [ ] `tauri-plugin-global-shortcut`
  - [ ] `tauri-plugin-shell`
  - [ ] `tauri-plugin-updater`
  - [ ] `tauri-plugin-store` (encrypted local storage)
- [ ] Set up Rust workspace with proper module structure in `src-tauri/src/`

## 2. React Frontend Setup

- [ ] Initialize React 19 with TypeScript (Vite as bundler — Tauri default)
- [ ] Configure `tsconfig.json` with strict mode, path aliases (`@/components`, `@/stores`, etc.)
- [ ] Install and configure Tailwind CSS 4
- [ ] Set up base CSS with CSS variables for theming (dark/light)
- [ ] Install core dependencies:
  - [ ] `zustand` — UI state management
  - [ ] `@tanstack/react-query` — async state
  - [ ] `@tauri-apps/api` — Tauri IPC bridge
  - [ ] `xterm.js` + `@xterm/addon-fit` — terminal rendering
  - [ ] `react-syntax-highlighter` or `shiki` — code highlighting
  - [ ] `cmdk` — command palette (Cmd+K)
  - [ ] `react-hotkeys-hook` — keyboard shortcuts
  - [ ] `react-virtuoso` — virtualized lists for blocks
  - [ ] `date-fns` — timestamps
- [ ] Configure Vite aliases matching tsconfig paths

## 3. Repository Structure

- [ ] Create full directory structure:
  ```
  src-tauri/src/
  ├── main.rs
  ├── lib.rs
  ├── workspace/
  │   └── mod.rs
  ├── agent/
  │   └── mod.rs
  ├── notification/
  │   └── mod.rs
  ├── storage/
  │   └── mod.rs
  ├── settings/
  │   └── mod.rs
  └── ipc/
      └── mod.rs
  ```
- [ ] Create frontend directory structure:
  ```
  src/
  ├── components/
  │   ├── workspace/
  │   ├── blocks/
  │   ├── agents/
  │   ├── notifications/
  │   ├── settings/
  │   └── shared/
  ├── stores/
  ├── hooks/
  ├── lib/
  ├── types/
  └── App.tsx
  ```
- [ ] Create placeholder `mod.rs` / `index.ts` files with module exports
- [ ] Set up `types/` directory with shared TypeScript interfaces

## 4. CI/CD Pipeline

- [ ] Create `.github/workflows/ci.yml`:
  - [ ] Trigger on push to `main` and all PRs
  - [ ] Matrix: macOS (arm64 + x86), Windows, Ubuntu
  - [ ] Steps: checkout → install Rust → install Node → install deps → lint → test → build
  - [ ] Cache: Cargo registry, target dir, node_modules
- [ ] Create `.github/workflows/release.yml`:
  - [ ] Trigger on tag push (`v*`)
  - [ ] Build cross-platform binaries
  - [ ] Create GitHub Release with artifacts
  - [ ] Generate changelog from conventional commits
- [ ] Create `.github/workflows/lint.yml`:
  - [ ] `cargo clippy -- -D warnings`
  - [ ] `cargo fmt -- --check`
  - [ ] `eslint` + `prettier --check`
  - [ ] `tsc --noEmit`

## 5. Development Tooling

- [ ] Create `.editorconfig` (2 spaces for TS/JSON, 4 for Rust, LF line endings)
- [ ] Configure ESLint with TypeScript strict rules
- [ ] Configure Prettier (no semicolons, single quotes, 100 print width)
- [ ] Configure `rustfmt.toml` (edition 2021, max width 100)
- [ ] Set up `husky` + `lint-staged` for pre-commit hooks:
  - [ ] Rust: `cargo fmt --check` + `cargo clippy`
  - [ ] TS: `eslint --fix` + `prettier --write`
- [ ] Create VS Code workspace settings (`.vscode/settings.json`, `extensions.json`)
- [ ] Add `.gitignore` covering Rust target, node_modules, dist, .env, .DS_Store

## 6. Dev Environment Scripts

- [ ] `package.json` scripts:
  - [ ] `dev` — Tauri dev mode with hot reload
  - [ ] `build` — Production build
  - [ ] `lint` — Run all linters
  - [ ] `lint:fix` — Auto-fix linting issues
  - [ ] `test` — Run all tests
  - [ ] `test:unit` — Frontend unit tests only
  - [ ] `test:rust` — Rust tests only
  - [ ] `typecheck` — TypeScript type checking
  - [ ] `storybook` — Launch Storybook (if used)
- [ ] Create `CLAUDE.md` at project root with development instructions for Claude Code agents

## Acceptance Criteria

- [ ] `npm run dev` launches a Tauri window with a blank React app
- [ ] `npm run build` produces a working binary for the host platform
- [ ] CI pipeline passes on all 3 platforms (macOS, Windows, Linux)
- [ ] All linters pass with zero warnings
- [ ] Tauri IPC bridge works (test with a simple ping-pong command)
- [ ] SQLite plugin initializes and creates a test database
- [ ] Application startup time < 2 seconds in dev mode
