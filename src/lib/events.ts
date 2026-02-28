import { listen, type UnlistenFn } from '@tauri-apps/api/event'

/** Subscribe to a Tauri event with typed payload. */
export async function onEvent<T>(
  event: string,
  handler: (payload: T) => void,
): Promise<UnlistenFn> {
  return listen<T>(event, (e) => handler(e.payload))
}

/** Typed event names for Tauri backend events. */
export const TauriEvents = {
  WORKSPACE_CHANGED: 'workspace:changed',
  WORKSPACE_DELETED: 'workspace:deleted',
  SESSION_UPDATED: 'session:updated',
  BLOCK_CREATED: 'block:created',
  BLOCK_UPDATED: 'block:updated',
  NOTIFICATION_CREATED: 'notification:created',
  // Agent events
  AGENT_STATUS_CHANGED: 'agent:status-change',
  AGENT_MESSAGE: 'agent:message',
  AGENT_PERMISSION_REQUEST: 'agent:permission-request',
  AGENT_TOKEN_UPDATE: 'agent:token-update',
  AGENT_ERROR: 'agent:error',
} as const

export type AgentStatusChangedPayload = {
  agentId: string
  status: string
  reason?: string
}

export type AgentMessagePayload = {
  agentId: string
  sessionId: string
  content: unknown
  blockType?: string
  toolName?: string
  toolInput?: unknown
  toolUseId?: string
  timestampMs: number
}

export type AgentPermissionPayload = {
  agentId: string
  requestId: string
  toolName: string
  description: string
}

export type AgentTokenUpdatePayload = {
  agentId: string
  inputTokens: number
  outputTokens: number
}

export type AgentErrorPayload = {
  agentId: string
  errorType: string
  message: string
}
