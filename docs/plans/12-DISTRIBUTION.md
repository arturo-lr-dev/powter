# Track 12 — Distribution & Release

> **Dependencies:** Track 01 (Scaffold), Track 02 (Rust Backend)
> **PRD Phase:** Phase 4, Weeks 17-20
> **Owners:** Agent L

---

## 1. Build Pipeline

### 1.1 Cross-Platform Builds

- [ ] Configure Tauri build for all targets:
  - [ ] macOS arm64 (Apple Silicon) — `.dmg` + `.app`
  - [ ] macOS x86_64 (Intel) — `.dmg` + `.app`
  - [ ] macOS universal binary (arm64 + x86_64 combined)
  - [ ] Windows x64 — `.msi` + `.exe` (NSIS installer)
  - [ ] Linux x64 — `.deb` (Debian/Ubuntu) + `.AppImage` (universal) + `.rpm` (Fedora)
- [ ] Configure CI workflow for release builds:
  - [ ] Trigger on git tag `v*`
  - [ ] Build all platform targets in parallel
  - [ ] Upload artifacts to GitHub Release
- [ ] Optimize build size:
  - [ ] Rust: release profile with `opt-level = "s"`, `lto = true`, `strip = true`
  - [ ] Frontend: Vite production build with tree shaking and minification
  - [ ] Target binary size: < 10 MB per platform

### 1.2 Node.js Sidecar Bundling

- [ ] Bundle Node.js sidecar (Agent SDK bridge) with the app:
  - [ ] Use `esbuild` or `rollup` to create single-file bundle
  - [ ] Include as Tauri resource or sidecar
  - [ ] Handle Node.js runtime dependency:
    - [ ] Option A: Require Node.js installed on system (detect in first-run)
    - [ ] Option B: Bundle minimal Node.js runtime
  - [ ] Document Node.js requirement in installation instructions

## 2. Code Signing

### 2.1 macOS

- [ ] Obtain Apple Developer certificate (Developer ID Application)
- [ ] Configure Tauri code signing:
  - [ ] Set `APPLE_CERTIFICATE` in CI secrets
  - [ ] Set `APPLE_CERTIFICATE_PASSWORD` in CI secrets
  - [ ] Set `APPLE_SIGNING_IDENTITY` in CI secrets
- [ ] Configure notarization:
  - [ ] Set `APPLE_ID` and `APPLE_PASSWORD` (app-specific) in CI secrets
  - [ ] Set `APPLE_TEAM_ID` in CI secrets
  - [ ] Use `tauri-plugin-updater` notarization support
- [ ] Verify: app runs on macOS without Gatekeeper warnings

### 2.2 Windows

- [ ] Obtain code signing certificate (EV recommended for SmartScreen)
- [ ] Configure Tauri Windows signing:
  - [ ] Set signing certificate in CI secrets
  - [ ] Configure `signtool` path in CI
- [ ] Verify: installer runs without SmartScreen warnings (or minimal)

### 2.3 Linux

- [ ] GPG sign release artifacts
- [ ] Create GPG key for LEGASINT SL releases
- [ ] Publish public key for verification

## 3. Auto-Update System

- [ ] Configure `tauri-plugin-updater`:
  - [ ] Update endpoint URL (GitHub Releases API or custom endpoint)
  - [ ] Update check frequency: on startup + every 6 hours
  - [ ] Signature verification for update packages
- [ ] Implement update UI in frontend:
  - [ ] "Update available" notification toast
  - [ ] "What's new" changelog display
  - [ ] "Update now" / "Later" / "Skip this version" buttons
  - [ ] Download progress bar
  - [ ] "Restart to apply" prompt after download
- [ ] Implement update settings:
  - [ ] Auto-check for updates: on/off
  - [ ] Auto-download: on/off
  - [ ] Update channel: stable / beta (future)
- [ ] Backend: generate update manifest JSON with each release
- [ ] Test update flow: v0.1.0 → v0.2.0 on all platforms

## 4. Package Manager Distribution

### 4.1 Homebrew (macOS)

- [ ] Create Homebrew tap repository: `homebrew-powter`
- [ ] Write Homebrew formula (`powter.rb`):
  - [ ] Download URL pointing to GitHub Release
  - [ ] SHA256 checksum verification
  - [ ] Cask formula (GUI app)
- [ ] Automate formula updates on new releases (CI workflow)
- [ ] Test: `brew install legasint/powter/powter` works

### 4.2 winget (Windows)

- [ ] Create winget manifest:
  - [ ] `manifests/l/LEGASINT/Powter/`
  - [ ] `installer.yaml`, `locale.en-US.yaml`, `version.yaml`
- [ ] Submit to winget-pkgs community repository
- [ ] Automate manifest updates on new releases
- [ ] Test: `winget install LEGASINT.Powter` works

### 4.3 AUR (Arch Linux)

- [ ] Create `PKGBUILD` for AUR:
  - [ ] `powter-bin` (prebuilt binary)
  - [ ] `powter-git` (build from source)
- [ ] Submit to AUR
- [ ] Test: `yay -S powter-bin` works

### 4.4 Flatpak / Snap (Optional)

- [ ] Evaluate Flatpak packaging for broad Linux support
- [ ] Create Flatpak manifest if decided
- [ ] Evaluate Snap packaging
- [ ] Create Snap manifest if decided

## 5. Release Process

### 5.1 Versioning

- [ ] Follow Semantic Versioning (semver):
  - [ ] `0.x.y` — pre-1.0 releases (breaking changes in minor)
  - [ ] `1.0.0` — first stable release
  - [ ] Patch: bug fixes
  - [ ] Minor: new features, backwards compatible
  - [ ] Major: breaking changes
- [ ] Tag format: `v0.1.0`, `v1.0.0`, etc.

### 5.2 Release Checklist

- [ ] Create release checklist template (`.github/RELEASE_CHECKLIST.md`):
  - [ ] All tests pass on CI (all platforms)
  - [ ] CHANGELOG.md updated
  - [ ] Version bumped in `Cargo.toml` and `package.json`
  - [ ] Version bumped in `tauri.conf.json`
  - [ ] Create git tag
  - [ ] CI builds all artifacts
  - [ ] Code signing verified on macOS and Windows
  - [ ] Auto-update tested from previous version
  - [ ] GitHub Release created with changelog
  - [ ] Homebrew formula updated
  - [ ] winget manifest updated
  - [ ] AUR package updated
  - [ ] Announcement posted (GitHub Discussions, community channels)

### 5.3 Release Automation

- [ ] Create `scripts/bump-version.sh`:
  - [ ] Accepts version argument
  - [ ] Updates `Cargo.toml`, `package.json`, `tauri.conf.json`
  - [ ] Creates git commit and tag
- [ ] Configure release-drafter GitHub Action:
  - [ ] Auto-generate release notes from merged PRs
  - [ ] Categorize by PR labels (features, fixes, docs, etc.)
- [ ] Create post-release workflow:
  - [ ] Trigger on GitHub Release published
  - [ ] Update Homebrew tap
  - [ ] Submit winget manifest PR
  - [ ] Update AUR PKGBUILD

## 6. System Tray

- [ ] Implement system tray with Tauri:
  - [ ] Tray icon (Powter logo, small)
  - [ ] Tray menu:
    - [ ] "Open Powter" — bring window to foreground
    - [ ] "Quick Switch" — workspace list submenu
    - [ ] Separator
    - [ ] "N agents running" (status indicator)
    - [ ] "N notifications" (unread count)
    - [ ] Separator
    - [ ] "Preferences..." → open settings
    - [ ] "Check for Updates..."
    - [ ] "Quit Powter"
  - [ ] Click tray icon → toggle window visibility
  - [ ] Tray icon badge: notification count (macOS) or overlay (Windows)
- [ ] Implement "close to tray" behavior:
  - [ ] When enabled: closing window hides to tray instead of quitting
  - [ ] "Quit" from tray menu or `Cmd+Q` actually quits
  - [ ] Show confirmation on first close-to-tray

## Acceptance Criteria

- [ ] Release builds produce working binaries on macOS, Windows, and Linux
- [ ] macOS app is signed and notarized (no Gatekeeper warnings)
- [ ] Windows installer is signed (minimal SmartScreen warnings)
- [ ] Binary size < 10 MB per platform
- [ ] Auto-update: detects new version, downloads, and installs correctly
- [ ] `brew install` works on macOS
- [ ] `winget install` works on Windows
- [ ] AUR package builds and installs correctly
- [ ] System tray shows correct status and notification count
- [ ] Close-to-tray keeps agents running in background
- [ ] Version bump script updates all version references
- [ ] Release workflow produces complete GitHub Release with all artifacts
- [ ] Full release can be executed in < 1 hour from tag push to published
