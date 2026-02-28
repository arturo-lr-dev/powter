# Track 04B — Visual Design Language

> **Dependencies:** Track 01 (Scaffold), Track 04 (Frontend Shell)
> **PRD Phase:** Phase 1, parallel with Track 04
> **Owners:** Agent D (co-owned with Track 04)
> **Aesthetic:** Dark terminal-native / neon glow / cyberpunk-utilitarian

---

## Aesthetic Direction

**Core concept:** Powter looks like a terminal evolved into an intelligent workspace. It should feel like the command line *grew a brain* — dark, luminous, precise. Think: the glow of a CRT monitor meeting modern glass morphism. Screens should feel like you're looking into a machine that's alive.

**Mood keywords:** Phosphor glow, dark void, terminal-native, neon precision, glass depth, ambient luminance, cyberdeck utility.

**What it is NOT:** Generic SaaS dashboard. Purple-gradient-on-white. Rounded-corner-card-soup. Anything that looks like "a React template."

---

## 1. Color System

### 1.1 Core Palette

- [ ] Define dark void backgrounds (NO pure black — use deep blue-blacks):
  ```css
  --bg-void:      #06080d;    /* deepest layer — window chrome */
  --bg-base:      #0a0e17;    /* main content background */
  --bg-surface:   #111827;    /* elevated surfaces, cards, blocks */
  --bg-elevated:  #1a2235;    /* hover states, active panels */
  --bg-overlay:   #0f1420ee;  /* modals, overlays with transparency */
  ```
- [ ] Define text hierarchy with cool undertone:
  ```css
  --text-primary:    #e2e8f0;  /* main text — NOT pure white */
  --text-secondary:  #8b9fc7;  /* secondary labels, timestamps */
  --text-tertiary:   #4a5a7a;  /* disabled, placeholder */
  --text-ghost:      #2a3550;  /* very subtle, decorative */
  ```
- [ ] Define glow accent system (the signature color):
  ```css
  --glow-primary:     #00e5ff;  /* cyan — THE brand color */
  --glow-primary-dim: #00b8d4;  /* cyan dimmed for less emphasis */
  --glow-primary-bg:  #00e5ff10; /* cyan at 6% for subtle backgrounds */
  --glow-secondary:   #a78bfa;  /* violet — secondary accent */
  --glow-success:     #34d399;  /* emerald green */
  --glow-warning:     #fbbf24;  /* amber */
  --glow-error:       #f87171;  /* coral red */
  --glow-info:        #60a5fa;  /* sky blue */
  ```
- [ ] Define border system with subtle luminance:
  ```css
  --border-default:  #1e293b;  /* barely visible border */
  --border-subtle:   #ffffff08; /* glass-like edge */
  --border-glow:     #00e5ff30; /* glowing border (accent) */
  --border-active:   #00e5ff;   /* full glow on focus/active */
  ```

### 1.2 Glow Effect System

- [ ] Create reusable glow CSS utilities in `src/styles/glow.css`:
  ```css
  /* Soft ambient glow — for cards and panels */
  .glow-ambient {
    box-shadow: 0 0 20px -5px var(--glow-primary-bg),
                0 0 60px -15px var(--glow-primary-bg);
  }

  /* Focused glow — for active/focused elements */
  .glow-focus {
    box-shadow: 0 0 0 1px var(--glow-primary),
                0 0 15px -3px var(--glow-primary),
                0 0 40px -10px rgba(0, 229, 255, 0.15);
  }

  /* Text glow — for headings, active labels */
  .glow-text {
    text-shadow: 0 0 10px var(--glow-primary),
                 0 0 40px rgba(0, 229, 255, 0.3);
  }

  /* Status glow variants */
  .glow-success { box-shadow: 0 0 12px -3px var(--glow-success); }
  .glow-error   { box-shadow: 0 0 12px -3px var(--glow-error); }
  .glow-warning { box-shadow: 0 0 12px -3px var(--glow-warning); }

  /* Pulse animation for active agents */
  @keyframes glow-pulse {
    0%, 100% { box-shadow: 0 0 8px -2px var(--glow-primary); }
    50%      { box-shadow: 0 0 20px -2px var(--glow-primary); }
  }
  .glow-pulse { animation: glow-pulse 2s ease-in-out infinite; }

  /* Breathing glow for streaming/loading */
  @keyframes glow-breathe {
    0%, 100% { opacity: 0.4; }
    50%      { opacity: 1; }
  }
  ```
- [ ] Create Tailwind plugin or utility classes for all glow variants
- [ ] Ensure glow effects use GPU-accelerated properties (`box-shadow`, `filter`)
- [ ] Add `prefers-reduced-motion` media query to disable glow animations

## 2. Typography

### 2.1 Font Stack

- [ ] **Monospace (primary):** `"Berkeley Mono", "JetBrains Mono", "Fira Code", monospace`
  - Berkeley Mono is the premium choice — license it or fallback to JetBrains Mono
  - This is a terminal-first app — monospace is the PRIMARY font, not secondary
  - Enable ligatures for code (`font-variant-ligatures: contextual`)
- [ ] **Display font:** `"Geist", "Satoshi", "Cabinet Grotesk", sans-serif`
  - For workspace names, dialog headings, onboarding text
  - NOT for body text — only large display usage
  - Geometric, technical feel — avoid humanist fonts
- [ ] **Body/UI font:** `"Geist Mono", "IBM Plex Mono", monospace`
  - Even UI labels use a mono or semi-mono font for terminal consistency
  - Keep the entire app feeling "typed", not "designed"
- [ ] Load fonts via `@font-face` with `font-display: swap`
- [ ] Bundle fonts in the Tauri app (no external CDN)

### 2.2 Type Scale

- [ ] Define terminal-appropriate scale (tighter than typical apps):
  ```css
  --font-xs:   0.6875rem;  /* 11px — timestamps, badges */
  --font-sm:   0.75rem;    /* 12px — secondary text, labels */
  --font-base: 0.8125rem;  /* 13px — body text, block content */
  --font-md:   0.875rem;   /* 14px — input text, prominent labels */
  --font-lg:   1rem;       /* 16px — section headings */
  --font-xl:   1.25rem;    /* 20px — panel titles */
  --font-2xl:  1.5rem;     /* 24px — workspace name in header */
  --font-3xl:  2rem;       /* 32px — onboarding hero text only */
  ```
- [ ] Default line height: 1.5 for body, 1.2 for headings, 1.6 for code blocks
- [ ] Letter spacing: `0.02em` for uppercase labels, `0` for body

## 3. Atmosphere & Depth

### 3.1 Background Layers

- [ ] Implement `src/styles/atmosphere.css`:
  - [ ] Subtle noise texture overlay on `--bg-base` (CSS `background-image` with inline SVG noise)
    ```css
    .noise-overlay::before {
      content: '';
      position: fixed;
      inset: 0;
      opacity: 0.03;
      background-image: url("data:image/svg+xml,..."); /* noise pattern */
      pointer-events: none;
      z-index: 9999;
    }
    ```
  - [ ] Subtle radial gradient on main panel background:
    ```css
    .bg-radial-glow {
      background: radial-gradient(
        ellipse at 50% 0%,
        rgba(0, 229, 255, 0.03) 0%,
        transparent 60%
      );
    }
    ```
  - [ ] Scanline effect (very subtle, toggleable in settings):
    ```css
    .scanlines::after {
      content: '';
      position: fixed;
      inset: 0;
      background: repeating-linear-gradient(
        transparent 0px, transparent 1px,
        rgba(0,0,0,0.03) 1px, rgba(0,0,0,0.03) 2px
      );
      pointer-events: none;
    }
    ```
- [ ] All atmosphere effects toggleable in Appearance settings
- [ ] Atmosphere effects respect `prefers-reduced-motion`

### 3.2 Glass Morphism (Selective)

- [ ] Implement glass effect for overlays and floating elements:
  ```css
  .glass {
    background: rgba(10, 14, 23, 0.8);
    backdrop-filter: blur(16px) saturate(180%);
    border: 1px solid var(--border-subtle);
  }
  .glass-heavy {
    background: rgba(10, 14, 23, 0.92);
    backdrop-filter: blur(24px) saturate(150%);
  }
  ```
- [ ] Apply glass to: Command Palette, modals, dropdown menus, tooltips, toast notifications
- [ ] NOT to: main panels, sidebar, block containers (those are solid for performance)

### 3.3 Depth & Elevation

- [ ] Define shadow system with colored shadows (not gray):
  ```css
  --shadow-sm:  0 1px 3px rgba(0, 0, 0, 0.4), 0 0 8px rgba(0, 229, 255, 0.02);
  --shadow-md:  0 4px 12px rgba(0, 0, 0, 0.5), 0 0 20px rgba(0, 229, 255, 0.03);
  --shadow-lg:  0 12px 40px rgba(0, 0, 0, 0.6), 0 0 60px rgba(0, 229, 255, 0.05);
  --shadow-glow: 0 0 30px rgba(0, 229, 255, 0.15);
  ```
- [ ] Elevated surfaces get progressively lighter `--bg-*` + matching shadow
- [ ] Active/focused surfaces add subtle glow shadow

## 4. Terminal DNA Elements

### 4.1 Cursor & Caret

- [ ] Custom blinking block cursor in prompt input (terminal-style, not thin line):
  ```css
  .terminal-cursor {
    display: inline-block;
    width: 0.6em;
    height: 1.2em;
    background: var(--glow-primary);
    animation: blink 1s step-end infinite;
    box-shadow: 0 0 8px var(--glow-primary);
  }
  @keyframes blink {
    50% { opacity: 0; }
  }
  ```
- [ ] Cursor glow matches accent color
- [ ] Input caret color set to `--glow-primary`

### 4.2 Prompt Line

- [ ] Prompt input styled like a terminal prompt:
  - [ ] Prefix indicator: `❯` or `$` or custom glyph in accent color
  - [ ] Prefix shows workspace short name: `powter ~/project ❯`
  - [ ] Prefix shows git branch: `powter ~/project (main) ❯`
  - [ ] Monospace font throughout input
  - [ ] Subtle bottom border with glow on focus
  - [ ] No rounded corners — sharp or 2px radius max

### 4.3 ASCII & Box-Drawing

- [ ] Use box-drawing characters for separators where appropriate:
  - [ ] `─` horizontal separator instead of CSS border in certain contexts
  - [ ] `│` for vertical separators in inline layouts
  - [ ] `╭╮╰╯` for block container corners (optional, in "retro" mode)
- [ ] Status indicators use terminal-style text:
  - [ ] `[RUNNING]` `[DONE]` `[ERROR]` `[WAITING]` with monospace + color
  - [ ] Or combine with dots: `● running` `✓ done` `✗ error`

### 4.4 Block Container Terminal Style

- [ ] Each block container has a thin top-border with accent color per type:
  - [ ] Prompt: `--glow-primary` (cyan)
  - [ ] Response: `--border-default` (subtle)
  - [ ] File Edit: `--glow-info` (blue)
  - [ ] Command: `--glow-primary` (cyan) — strongest terminal vibes
  - [ ] Tool Use: `--glow-secondary` (violet)
  - [ ] Error: `--glow-error` (red)
  - [ ] Permission: `--glow-warning` (amber)
- [ ] Block header shows type label in monospace uppercase with subtle letter-spacing
- [ ] Command blocks get a mini terminal chrome: `● ● ●` dots in header (decorative)

### 4.5 Scrollbar

- [ ] Custom scrollbar matching terminal aesthetic:
  ```css
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb {
    background: var(--border-default);
    border-radius: 3px;
  }
  ::-webkit-scrollbar-thumb:hover {
    background: var(--glow-primary-dim);
    box-shadow: 0 0 6px var(--glow-primary-bg);
  }
  ```

## 5. Micro-Interactions & Motion

### 5.1 Motion Principles

- [ ] **Speed:** Interactions feel snappy. Nothing exceeds 300ms. Most are 150ms.
- [ ] **Easing:** Use `cubic-bezier(0.16, 1, 0.3, 1)` (sharp deceleration) for most transitions
- [ ] **Direction:** Elements enter from the direction of their trigger (sidebars from left, dropdowns from top)
- [ ] **Glow follows focus:** When focus moves, glow trails briefly
- [ ] Install `motion` (Framer Motion) for React component animations

### 5.2 Entrance Animations

- [ ] App launch sequence:
  - [ ] 0ms: Window appears with `--bg-void` background
  - [ ] 100ms: Sidebar fades in from left (opacity + translateX)
  - [ ] 200ms: Main panel fades in (opacity)
  - [ ] 300ms: Powter logo/wordmark glows briefly in center, then fades
  - [ ] 400ms: Content loads, blocks appear with stagger (50ms each)
- [ ] Workspace switch:
  - [ ] Current content fades out (100ms, opacity)
  - [ ] New content fades in (150ms, opacity + slight translateY)
  - [ ] Sidebar active indicator slides (200ms, translateY with glow trail)
- [ ] New block appearing (during streaming):
  - [ ] Block slides in from bottom (translateY: 8px → 0, opacity: 0 → 1, 150ms)
  - [ ] Brief glow flash on the block's top border (200ms)

### 5.3 Hover & Focus States

- [ ] **Buttons:**
  - [ ] Primary: background lightens + subtle glow appears (100ms)
  - [ ] Ghost: text color shifts to accent + underline slides in
  - [ ] Active (pressed): scale(0.98) + glow intensifies
- [ ] **Sidebar workspace icons:**
  - [ ] Hover: icon lifts (translateY: -1px) + glow-ambient appears
  - [ ] Active: left border bar glows solid accent color
- [ ] **Agent tabs:**
  - [ ] Hover: bottom border fades in with accent color
  - [ ] Active: bottom border solid + background subtle accent tint
- [ ] **Blocks:**
  - [ ] Hover: left border brightens + background lifts to `--bg-elevated`
  - [ ] Focused (keyboard): full glow-focus ring
- [ ] **Inputs:**
  - [ ] Focus: border transitions from `--border-default` to `--border-active` with glow
  - [ ] Caret glow pulses subtly

### 5.4 Loading & Streaming States

- [ ] Agent processing indicator:
  - [ ] Thin progress bar at top of main panel (indeterminate, accent color, 2px height)
  - [ ] Bar uses gradient: transparent → accent → transparent, animating left-to-right
- [ ] Block streaming animation:
  - [ ] Text appears with subtle typewriter effect (optional, can be instant)
  - [ ] Blinking cursor at end of streaming text
  - [ ] Block bottom edge has faint glow while receiving data
- [ ] Skeleton loaders:
  - [ ] Dark shimmer effect (left-to-right sweep) using `background-size` animation
  - [ ] Shimmer color: subtle accent tint, not gray

### 5.5 Notification Animations

- [ ] Toast enter: slide from right (translateX: 100% → 0) + fade + glow flash
- [ ] Toast exit: slide right + fade out (200ms)
- [ ] Permission request: block border pulses amber glow 3 times then holds steady
- [ ] Badge count update: number briefly scales up (1 → 1.2 → 1, 200ms)

## 6. Component Visual Overrides

These override the generic specs in Track 04 section 1.2:

### 6.1 Command Palette (Cmd+K)

- [ ] Full-screen overlay: `--bg-overlay` with backdrop blur
- [ ] Centered search box (max-width 640px):
  - [ ] Glass morphism background
  - [ ] Glowing bottom border (accent)
  - [ ] Input with monospace font + block cursor
  - [ ] Prefix: `>` in accent color
- [ ] Results list:
  - [ ] Each item: monospace label + dimmed description
  - [ ] Selected item: accent background tint + left border glow
  - [ ] Section headers in uppercase with `--text-tertiary`
  - [ ] Keyboard hint badges (`↵`, `⌘1`, `esc`) in `--text-ghost`

### 6.2 Modal / Dialog

- [ ] Dark glass background overlay (blur 16px)
- [ ] Modal container: `--bg-surface` with thin glowing border
- [ ] No rounded corners beyond 4px (sharp, technical feel)
- [ ] Header: monospace uppercase title + close button (minimal)
- [ ] Footer: buttons aligned right, primary button with glow on hover

### 6.3 Badge / Status Indicators

- [ ] Status badges combine text + glow:
  - [ ] Running: `● RUNNING` — green text with green glow-pulse
  - [ ] Error: `✗ ERROR` — red text with static red glow
  - [ ] Complete: `✓ DONE` — green text, no glow (settled)
  - [ ] Waiting: `◉ WAITING` — amber text with amber glow-breathe
  - [ ] Paused: `❚❚ PAUSED` — blue text, no glow
- [ ] Monospace font, uppercase, letter-spacing 0.05em
- [ ] Compact pill shape with very subtle background tint

### 6.4 Toast Notifications

- [ ] Glass morphism container with colored left border per priority:
  - [ ] Critical: 3px `--glow-error` left border + red glow ambient
  - [ ] High: 3px `--glow-warning` left border
  - [ ] Medium: 3px `--glow-info` left border
  - [ ] Low: 3px `--border-default` left border
- [ ] Title in semi-bold monospace, body in regular
- [ ] Action buttons styled as ghost buttons with accent hover

### 6.5 Diff View

- [ ] Dark background (not the usual white diff)
- [ ] Addition lines: very subtle green tint background (`rgba(52, 211, 153, 0.08)`)
- [ ] Deletion lines: very subtle red tint background (`rgba(248, 113, 113, 0.08)`)
- [ ] Line numbers in `--text-ghost` color
- [ ] Changed characters highlighted with stronger tint + underline
- [ ] Gutter indicator: green `+` / red `-` with matching glow

## 7. Light Theme Adaptation

- [ ] Light theme inverts the depth model but KEEPS the glow identity:
  - [ ] Backgrounds: white → warm grays (`#fafafa`, `#f1f5f9`, `#e2e8f0`)
  - [ ] Glow accent shifts to deeper cyan: `#0891b2` (visible on light)
  - [ ] Shadows become traditional (no colored shadows on light)
  - [ ] Text: near-black (`#0f172a`) hierarchy
  - [ ] Terminal blocks STAY dark even in light theme (code stays dark)
  - [ ] Atmosphere effects (noise, scanlines) disabled in light theme
- [ ] Light theme is secondary — dark is the flagship experience

## 8. Performance Guardrails

- [ ] Glow box-shadows use `will-change: box-shadow` on animated elements only
- [ ] Backdrop-filter limited to max 3 simultaneous elements
- [ ] Noise overlay is a single fixed element (not per-component)
- [ ] All animations use `transform` and `opacity` only (GPU composited)
- [ ] Glow-pulse animations use `@media (prefers-reduced-motion: reduce)` fallback
- [ ] Provide "Reduce effects" toggle in Appearance settings:
  - [ ] Disables: noise, scanlines, glow animations, backdrop blur
  - [ ] Keeps: color system, typography, layout, static glows

## Acceptance Criteria

- [ ] App screenshot immediately reads as "dark terminal tool" not "generic SaaS"
- [ ] Glow effects are visible but not overwhelming (subtle ambient, strong on focus)
- [ ] Monospace typography is dominant throughout the entire UI
- [ ] Command palette feels like typing into a terminal
- [ ] Prompt input area unmistakably looks like a terminal prompt
- [ ] Block type borders create visual rhythm with distinct colors
- [ ] Streaming text has visible cursor and glow feedback
- [ ] All micro-interactions are < 300ms and feel snappy
- [ ] Performance: no frame drops with 5+ glow animations visible
- [ ] `prefers-reduced-motion` disables all animations gracefully
- [ ] Light theme is usable but dark theme is clearly the intended experience
- [ ] No element in the UI looks like it came from a generic component library
