import { useState } from 'react'
import { useSetting } from '../../hooks/useSetting'
import type { GlobalSettings, UiSettings } from '../../types/settings'

type Tab = 'general' | 'appearance' | 'notifications' | 'shortcuts' | 'claude' | 'about'

interface SettingsPageProps {
  onClose: () => void
}

export function SettingsPage({ onClose }: SettingsPageProps) {
  const [activeTab, setActiveTab] = useState<Tab>('general')

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-label="Settings"
    >
      {/* Backdrop */}
      <button
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-label="Close settings"
      />

      {/* Dialog */}
      <div className="relative z-10 flex w-[820px] max-w-[96vw] h-[600px] max-h-[90vh] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-[4px] overflow-hidden shadow-2xl">
        {/* Sidebar tabs */}
        <nav
          className="w-44 shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col py-4"
          aria-label="Settings categories"
        >
          <div className="px-4 mb-4">
            <p className="text-[10px] font-mono uppercase tracking-widest text-[var(--text-ghost)]">
              Settings
            </p>
          </div>
          {(
            [
              ['general', 'General'],
              ['appearance', 'Appearance'],
              ['notifications', 'Notifications'],
              ['shortcuts', 'Shortcuts'],
              ['claude', 'Claude Code'],
              ['about', 'About'],
            ] as [Tab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={[
                'text-left px-4 py-2 text-xs font-mono transition-colors',
                activeTab === id
                  ? 'text-[var(--text-primary)] bg-[var(--bg-elevated)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]/50',
              ].join(' ')}
            >
              {label}
            </button>
          ))}
        </nav>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'general' && <GeneralTab />}
          {activeTab === 'appearance' && <AppearanceTab />}
          {activeTab === 'notifications' && <NotificationsTab />}
          {activeTab === 'shortcuts' && <ShortcutsTab />}
          {activeTab === 'claude' && <ClaudeCodeTab />}
          {activeTab === 'about' && <AboutTab />}
        </div>

        {/* Close button */}
        <button
          className="absolute top-3 right-3 text-[var(--text-ghost)] hover:text-[var(--text-primary)] transition-colors font-mono text-xs"
          onClick={onClose}
          aria-label="Close"
        >
          ✕
        </button>
      </div>
    </div>
  )
}

// ─── General Tab ────────────────────────────────────────────────────────────

function GeneralTab() {
  const [claudePath, setClaudePath] = useSetting('global', 'claudeCodePath')
  const [defaultModel, setDefaultModel] = useSetting('global', 'defaultModel')
  const [maxAgents, setMaxAgents] = useSetting('global', 'maxConcurrentAgents')
  const [telemetry, setTelemetry] = useSetting('global', 'telemetryEnabled')
  const [autoUpdate, setAutoUpdate] = useSetting('global', 'autoUpdate')

  return (
    <div className="space-y-6">
      <SectionHeading>General</SectionHeading>

      <SettingRow label="Claude Code Binary" description="Path to the claude CLI executable.">
        <div className="flex gap-2">
          <input
            type="text"
            value={String(claudePath)}
            onChange={(e) => setClaudePath(e.target.value as string)}
            className="flex-1 bg-[var(--bg-void)] border border-[var(--border-subtle)] rounded-[3px] px-3 py-1.5 text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-cyan)]"
          />
          <button className="px-3 py-1.5 text-xs font-mono bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[3px] hover:border-[var(--accent-cyan)] transition-colors">
            Detect
          </button>
        </div>
      </SettingRow>

      <SettingRow label="Default Model" description="Model used when creating new agents.">
        <select
          value={String(defaultModel)}
          onChange={(e) => setDefaultModel(e.target.value as GlobalSettings['defaultModel'])}
          className="bg-[var(--bg-void)] border border-[var(--border-subtle)] rounded-[3px] px-3 py-1.5 text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-cyan)]"
        >
          <option value="opus">claude-opus (most capable)</option>
          <option value="sonnet">claude-sonnet (balanced)</option>
          <option value="haiku">claude-haiku (fastest)</option>
        </select>
      </SettingRow>

      <SettingRow
        label="Max Concurrent Agents"
        description="Maximum number of agents running simultaneously."
      >
        <input
          type="number"
          min={1}
          max={10}
          value={Number(maxAgents)}
          onChange={(e) => setMaxAgents(Number(e.target.value) as unknown as typeof maxAgents)}
          className="w-20 bg-[var(--bg-void)] border border-[var(--border-subtle)] rounded-[3px] px-3 py-1.5 text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-cyan)]"
        />
      </SettingRow>

      <SettingRow
        label="Auto Update"
        description="Automatically download and install updates."
      >
        <Toggle
          checked={Boolean(autoUpdate)}
          onChange={(v) => setAutoUpdate(v as unknown as typeof autoUpdate)}
        />
      </SettingRow>

      <SettingRow
        label="Telemetry"
        description="Send anonymous usage data to help improve Powter. No code or prompts are ever sent."
      >
        <Toggle
          checked={Boolean(telemetry)}
          onChange={(v) => setTelemetry(v as unknown as typeof telemetry)}
        />
      </SettingRow>
    </div>
  )
}

// ─── Appearance Tab ──────────────────────────────────────────────────────────

function AppearanceTab() {
  const [fontSize, setFontSize] = useSetting('ui', 'fontSize')
  const [density, setDensity] = useSetting('ui', 'blockDensity')
  const [showTokens, setShowTokens] = useSetting('ui', 'showTokenCounts')
  const [showTimestamps, setShowTimestamps] = useSetting('ui', 'showTimestamps')
  const [showModel, setShowModel] = useSetting('ui', 'showModelBadge')

  return (
    <div className="space-y-6">
      <SectionHeading>Appearance</SectionHeading>

      <SettingRow label="Font Size" description="Base monospace font size in pixels (10–20).">
        <div className="flex items-center gap-3">
          <input
            type="range"
            min={10}
            max={20}
            value={Number(fontSize)}
            onChange={(e) => setFontSize(Number(e.target.value) as unknown as typeof fontSize)}
            className="w-24 accent-[var(--accent-cyan)]"
          />
          <span className="text-xs font-mono text-[var(--text-primary)]">{fontSize}px</span>
        </div>
      </SettingRow>

      <SettingRow label="Block Density" description="Padding around block content.">
        <select
          value={String(density)}
          onChange={(e) => setDensity(e.target.value as typeof density)}
          className="bg-[var(--bg-void)] border border-[var(--border-subtle)] rounded-[3px] px-3 py-1.5 text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-cyan)]"
        >
          <option value="compact">Compact</option>
          <option value="default">Default</option>
          <option value="comfortable">Comfortable</option>
        </select>
      </SettingRow>

      <SettingRow label="Show Token Counts" description="Display token counts on response blocks.">
        <Toggle checked={Boolean(showTokens)} onChange={(v) => setShowTokens(v as unknown as typeof showTokens)} />
      </SettingRow>

      <SettingRow label="Show Timestamps" description="Display creation timestamps on blocks.">
        <Toggle checked={Boolean(showTimestamps)} onChange={(v) => setShowTimestamps(v as unknown as typeof showTimestamps)} />
      </SettingRow>

      <SettingRow label="Show Model Badge" description="Display the model name on agent tabs.">
        <Toggle checked={Boolean(showModel)} onChange={(v) => setShowModel(v as unknown as typeof showModel)} />
      </SettingRow>
    </div>
  )
}

// ─── Notifications Tab ───────────────────────────────────────────────────────

function NotificationsTab() {
  return (
    <div className="space-y-6">
      <SectionHeading>Notifications</SectionHeading>
      <div className="overflow-x-auto">
        <table className="w-full text-xs font-mono border-collapse">
          <thead>
            <tr className="border-b border-[var(--border-subtle)]">
              <th className="text-left py-2 pr-4 text-[var(--text-ghost)] font-normal">Category</th>
              <th className="text-center py-2 px-3 text-[var(--text-ghost)] font-normal">OS</th>
              <th className="text-center py-2 px-3 text-[var(--text-ghost)] font-normal">Sound</th>
              <th className="text-center py-2 px-3 text-[var(--text-ghost)] font-normal">Toast</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {[
              { label: 'Permission Required', key: 'permission_required', defaults: [true, true, true] },
              { label: 'Task Complete', key: 'task_complete', defaults: [true, false, true] },
              { label: 'Error', key: 'error', defaults: [true, false, true] },
              { label: 'Progress Update', key: 'progress_update', defaults: [false, false, false] },
              { label: 'Informational', key: 'informational', defaults: [false, false, false] },
            ].map(({ label, defaults }) => (
              <tr key={label}>
                <td className="py-2 pr-4 text-[var(--text-primary)]">{label}</td>
                {defaults.map((d, i) => (
                  <td key={i} className="text-center py-2 px-3">
                    <input
                      type="checkbox"
                      defaultChecked={d}
                      className="accent-[var(--accent-cyan)]"
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ─── Keyboard Shortcuts Tab ──────────────────────────────────────────────────

const DEFAULT_SHORTCUTS = [
  { action: 'New agent', keys: 'Cmd+N' },
  { action: 'Close agent', keys: 'Cmd+W' },
  { action: 'Command palette', keys: 'Cmd+K' },
  { action: 'Next agent tab', keys: 'Ctrl+Tab' },
  { action: 'Previous agent tab', keys: 'Ctrl+Shift+Tab' },
  { action: 'Split view', keys: 'Cmd+Shift+S' },
  { action: 'Block search', keys: 'Cmd+F' },
  { action: 'Workspace search', keys: 'Cmd+Shift+F' },
  { action: 'Focus previous block', keys: 'Cmd+↑' },
  { action: 'Focus next block', keys: 'Cmd+↓' },
  { action: 'Open settings', keys: 'Cmd+,' },
]

function ShortcutsTab() {
  return (
    <div className="space-y-4">
      <SectionHeading>Keyboard Shortcuts</SectionHeading>
      <div className="space-y-1">
        {DEFAULT_SHORTCUTS.map(({ action, keys }) => (
          <div
            key={action}
            className="flex items-center justify-between py-2 px-3 rounded-[3px] hover:bg-[var(--bg-surface)] group"
          >
            <span className="text-xs font-mono text-[var(--text-primary)]">{action}</span>
            <kbd className="text-[10px] font-mono text-[var(--text-secondary)] bg-[var(--bg-void)] border border-[var(--border-subtle)] px-2 py-0.5 rounded-[3px]">
              {keys}
            </kbd>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Claude Code Tab ─────────────────────────────────────────────────────────

function ClaudeCodeTab() {
  const [systemPrompt, setSystemPrompt] = useSetting('agent_defaults', 'defaultSystemPrompt')
  const [maxTokens, setMaxTokens] = useSetting('agent_defaults', 'defaultMaxTokens')
  const [warningPct, setWarningPct] = useSetting('agent_defaults', 'warningThresholdPct')

  return (
    <div className="space-y-6">
      <SectionHeading>Claude Code</SectionHeading>

      <SettingRow
        label="Default System Prompt"
        description="Sent with every new agent session unless overridden per workspace."
      >
        <textarea
          value={String(systemPrompt)}
          onChange={(e) => setSystemPrompt(e.target.value as unknown as typeof systemPrompt)}
          rows={4}
          className="w-full bg-[var(--bg-void)] border border-[var(--border-subtle)] rounded-[3px] px-3 py-2 text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-cyan)] resize-none"
          placeholder="No default system prompt..."
        />
      </SettingRow>

      <SettingRow label="Default Token Budget" description="Maximum tokens per agent session.">
        <input
          type="number"
          value={Number(maxTokens)}
          onChange={(e) => setMaxTokens(Number(e.target.value) as unknown as typeof maxTokens)}
          step={10000}
          min={10000}
          className="w-32 bg-[var(--bg-void)] border border-[var(--border-subtle)] rounded-[3px] px-3 py-1.5 text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-cyan)]"
        />
      </SettingRow>

      <SettingRow label="Warning Threshold" description="Emit a warning at this percentage of budget.">
        <div className="flex items-center gap-3">
          <input
            type="range"
            min={50}
            max={99}
            value={Number(warningPct)}
            onChange={(e) => setWarningPct(Number(e.target.value) as unknown as typeof warningPct)}
            className="w-24 accent-[var(--accent-cyan)]"
          />
          <span className="text-xs font-mono text-[var(--text-primary)]">{warningPct}%</span>
        </div>
      </SettingRow>
    </div>
  )
}

// ─── About Tab ───────────────────────────────────────────────────────────────

function AboutTab() {
  return (
    <div className="space-y-6">
      <SectionHeading>About</SectionHeading>
      <div className="space-y-3 text-xs font-mono">
        <InfoRow label="POWTER" value="0.1.0" />
        <InfoRow label="License" value="MIT" />
        <InfoRow label="Built with" value="Tauri 2.0 · React 19 · TypeScript" />
      </div>
      <div className="flex gap-3 mt-4">
        <a
          href="https://github.com/powter/powter"
          target="_blank"
          rel="noreferrer"
          className="text-xs font-mono text-[var(--accent-cyan)] hover:underline"
        >
          GitHub
        </a>
        <span className="text-[var(--text-ghost)]">·</span>
        <a
          href="https://github.com/powter/powter/issues"
          target="_blank"
          rel="noreferrer"
          className="text-xs font-mono text-[var(--accent-cyan)] hover:underline"
        >
          Report Issue
        </a>
      </div>
    </div>
  )
}

// ─── Shared primitives ───────────────────────────────────────────────────────

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-sm font-mono text-[var(--text-primary)] border-b border-[var(--border-subtle)] pb-2">
      {children}
    </h2>
  )
}

interface SettingRowProps {
  label: string
  description?: string
  children: React.ReactNode
}

function SettingRow({ label, description, children }: SettingRowProps) {
  return (
    <div className="flex items-start justify-between gap-6">
      <div className="flex-1 min-w-0">
        <p className="text-xs font-mono text-[var(--text-primary)]">{label}</p>
        {description && (
          <p className="text-[11px] font-mono text-[var(--text-secondary)] mt-0.5">{description}</p>
        )}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  )
}

interface ToggleProps {
  checked: boolean
  onChange: (value: boolean) => void
}

function Toggle({ checked, onChange }: ToggleProps) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={[
        'relative w-9 h-5 rounded-full transition-colors duration-200',
        checked ? 'bg-[var(--accent-cyan)]' : 'bg-[var(--bg-void)] border border-[var(--border-subtle)]',
      ].join(' ')}
    >
      <span
        className={[
          'absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform duration-200',
          checked ? 'translate-x-4' : 'translate-x-0.5',
        ].join(' ')}
      />
    </button>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-[var(--text-ghost)]">{label}</span>
      <span className="text-[var(--text-primary)]">{value}</span>
    </div>
  )
}
