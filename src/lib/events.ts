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
  AGENT_STATUS_CHANGED: 'agent:status-changed',
} as const
