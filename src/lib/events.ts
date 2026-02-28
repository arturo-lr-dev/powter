import { listen, type UnlistenFn } from '@tauri-apps/api/event'

/** Subscribe to a Tauri event with typed payload. */
export async function onEvent<T>(
  event: string,
  handler: (payload: T) => void,
): Promise<UnlistenFn> {
  return listen<T>(event, (e) => handler(e.payload))
}
