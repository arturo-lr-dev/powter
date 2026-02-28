export interface GlobalSettings {
  theme: 'dark' | 'light' | 'system'
  language: string
  claudeCodePath: string
  defaultModel: string
  maxConcurrentAgents: number
  telemetryEnabled: boolean
  autoUpdate: boolean
  startMinimized: boolean
  closeToTray: boolean
}

export interface UiSettings {
  fontFamily: string
  fontSize: number
  sidebarDefaultCollapsed: boolean
  blockDensity: 'compact' | 'default' | 'comfortable'
  showTokenCounts: boolean
  showTimestamps: boolean
  showModelBadge: boolean
}

export interface NotificationSettings {
  permissionRequired: { os: boolean; sound: boolean; toast: boolean }
  taskComplete: { os: boolean; sound: boolean; toast: boolean }
  error: { os: boolean; sound: boolean; toast: boolean }
  progressUpdate: { os: boolean; sound: boolean; toast: boolean }
  informational: { os: boolean; sound: boolean; toast: boolean }
  dndEnabled: boolean
  dndStartHour?: number
  dndEndHour?: number
  autoDismissMs: number
  groupThreshold: number
}

export interface KeyBinding {
  action: string
  description: string
  keys: string
  default: string
}

export interface AgentDefaultSettings {
  defaultSystemPrompt: string
  defaultMcpConfig: string
  defaultMaxTokens: number
  warningThresholdPct: number
  atLimitAction: 'pause' | 'terminate' | 'warn'
}

export type Settings = GlobalSettings
