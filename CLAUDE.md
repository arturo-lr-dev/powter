# POWTER — Development Rules

> The Agentic Workspace for Claude Code — Tauri 2.0 + React 19 + TypeScript + Tailwind CSS 4

## Project Structure

```
src-tauri/src/     Rust backend (workspace, agent, storage, notification, settings, ipc)
src/               React frontend (components, stores, hooks, lib, types)
src/components/    workspace/, blocks/, agents/, notifications/, settings/, shared/
src/stores/        Zustand stores (uiStore, workspaceStore, agentStore, blockStore, notificationStore)
docs/plans/        Implementation plans by track (00-12 + 04B visual design)
```

## Commands

```bash
npm run dev          # Tauri dev mode with hot reload
npm run build        # Production build
npm run lint         # ESLint + Prettier + cargo clippy + cargo fmt check
npm run test         # All tests (Vitest + cargo test)
npm run typecheck    # tsc --noEmit
cargo test           # Rust tests only (run from src-tauri/)
```

## Git Rules

- Branch naming: `track-XX/feature-name` (e.g., `track-04/prompt-input`)
- Conventional Commits: `feat(track-04):`, `fix(track-02):`, `docs:`, `test:`, `chore:`
- Squash merge to `main`
- Never force push to `main`
- Never commit `.env`, API keys, or secrets

## Rust (src-tauri/)

- All public functions need doc comments
- Every IPC command goes in `ipc/` and is registered in `main.rs`
- Use `thiserror` for error types — all errors serialize to frontend via serde
- Storage repos live in `storage/` — one file per entity (workspace_repo, session_repo, block_repo)
- Always use `tauri::State` for shared state (DB pool, active workspace)
- Run `cargo clippy -- -D warnings` before committing — zero warnings
- Run `cargo fmt` — no formatting diffs

## TypeScript / React (src/)

- Strict mode always. No `any` — use `unknown` and narrow
- Functional components only. No class components
- All component props get an explicit interface (not inline)
- Zustand for UI state, React Query for async/server state
- Tauri IPC wrappers live in `lib/tauri.ts` — never call `invoke()` directly from components
- Tauri event listeners in `lib/events.ts` — never call `listen()` directly from components
- Custom hooks for all Tauri interactions: `hooks/useTauriCommand.ts`
- File naming: `PascalCase.tsx` for components, `camelCase.ts` for everything else
- Types/interfaces go in `types/` — shared across the app
- No barrel exports (`index.ts` re-exporting everything). Import directly from file

## Visual Design (CRITICAL — read docs/plans/04B-VISUAL-DESIGN-LANGUAGE.md)

- Dark-first. Backgrounds are true blacks with neutral undertone (`#000000` to `#1f1f1f`), no blue tint
- Primary accent: cyan `#00e5ff` with glow. Used for focus rings, active states, prompt prefix
- Monospace is the PRIMARY font. The app must feel "typed, not designed"
- Font stack: `Berkeley Mono` > `JetBrains Mono` > `Fira Code` > monospace
- Never use Inter, Roboto, Arial, or system sans-serif as body font
- Glow effects on: focus states, active elements, status indicators, streaming
- All interactive elements need visible hover + focus states with glow transitions
- No border-radius above 6px. Keep it sharp and technical
- Buttons: primary gets glow on hover, ghost gets underline slide, all scale(0.98) on press
- Status badges use monospace uppercase: `● RUNNING`, `✓ DONE`, `✗ ERROR`
- Terminal prompt prefix in input: `workspace ~/path (branch) ❯`
- Block containers have colored top-border per type (cyan, blue, violet, red, amber)
- Command blocks get `--bg-void` background + `● ● ●` terminal chrome in header
- Glass morphism (`backdrop-filter: blur`) only on floating elements (modals, tooltips, palettes)
- All animations < 300ms. Easing: `cubic-bezier(0.16, 1, 0.3, 1)`
- Respect `prefers-reduced-motion` — disable glow animations and atmosphere effects

## Shared Patterns

- Error handling: Rust errors → serialized JSON → typed frontend errors → user-facing toast
- Events flow: Rust emits Tauri event → `lib/events.ts` listener → Zustand store update → React re-render
- IPC flow: React hook → `lib/tauri.ts` wrapper → Tauri IPC → Rust command → response
- Blocks flow: Claude stream → Rust parser → SQLite insert → Tauri event → blockStore → render
- All IDs are UUIDs (v4). Generated in Rust with `uuid` crate

## Testing

- Vitest for frontend, `cargo test` for Rust
- Mock Tauri IPC in frontend tests via `src/test/setup.ts`
- Minimum 80% coverage on new code
- Name test files: `ComponentName.test.tsx` or `module_name_test.rs`

## Do NOT

- Add dependencies without justification — keep the bundle small
- Use `console.log` in production code — use a debug utility
- Create components in `shared/` unless used by 3+ other components
- Write CSS outside of Tailwind utilities unless it's in `src/styles/` global files
- Skip accessibility: all interactive elements need keyboard support + ARIA labels
- Create new Zustand stores without documenting them in this file
- Use `useEffect` for data fetching — use React Query
- Put business logic in components — extract to hooks or lib/
