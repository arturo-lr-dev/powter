import { getAllSettings, getSetting, setSetting } from './tauri'
import type {
  AgentDefaultSettings,
  GlobalSettings,
  NotificationSettings,
  UiSettings,
} from '../types/settings'

const DEFAULTS = {
  global: {
    theme: 'dark',
    language: 'en',
    claudeCodePath: 'claude',
    defaultModel: 'sonnet',
    maxConcurrentAgents: 5,
    telemetryEnabled: false,
    autoUpdate: true,
    startMinimized: false,
    closeToTray: false,
  } satisfies GlobalSettings,

  ui: {
    fontFamily: 'Berkeley Mono, JetBrains Mono, Fira Code, monospace',
    fontSize: 13,
    sidebarDefaultCollapsed: false,
    blockDensity: 'default',
    showTokenCounts: true,
    showTimestamps: true,
    showModelBadge: true,
  } satisfies UiSettings,

  notifications: {
    permissionRequired: { os: true, sound: true, toast: true },
    taskComplete: { os: true, sound: false, toast: true },
    error: { os: true, sound: false, toast: true },
    progressUpdate: { os: false, sound: false, toast: false },
    informational: { os: false, sound: false, toast: false },
    dndEnabled: false,
    autoDismissMs: 5000,
    groupThreshold: 3,
  } satisfies NotificationSettings,

  agent_defaults: {
    defaultSystemPrompt: '',
    defaultMcpConfig: '{}',
    defaultMaxTokens: 200000,
    warningThresholdPct: 75,
    atLimitAction: 'pause',
  } satisfies AgentDefaultSettings,
}

type Namespace = keyof typeof DEFAULTS
type SettingsForNamespace<N extends Namespace> = (typeof DEFAULTS)[N]

/** Read a single typed setting value from the backend. Falls back to default. */
export async function readSetting<N extends Namespace, K extends keyof SettingsForNamespace<N>>(
  namespace: N,
  key: K,
): Promise<SettingsForNamespace<N>[K]> {
  const raw = await getSetting(namespace, String(key))
  if (raw === null) return DEFAULTS[namespace][key] as SettingsForNamespace<N>[K]
  try {
    return JSON.parse(raw) as SettingsForNamespace<N>[K]
  } catch {
    return raw as unknown as SettingsForNamespace<N>[K]
  }
}

/** Write a single typed setting value to the backend. */
export async function writeSetting<N extends Namespace, K extends keyof SettingsForNamespace<N>>(
  namespace: N,
  key: K,
  value: SettingsForNamespace<N>[K],
): Promise<void> {
  await setSetting(namespace, String(key), JSON.stringify(value))
}

/** Read all settings in a namespace and merge with defaults. */
export async function readAllSettings<N extends Namespace>(
  namespace: N,
): Promise<SettingsForNamespace<N>> {
  const raw = await getAllSettings(namespace)
  const defaults = { ...DEFAULTS[namespace] } as SettingsForNamespace<N>
  for (const [k, v] of Object.entries(raw)) {
    try {
      ;(defaults as Record<string, unknown>)[k] = JSON.parse(v)
    } catch {
      ;(defaults as Record<string, unknown>)[k] = v
    }
  }
  return defaults
}

export { DEFAULTS as settingDefaults }
