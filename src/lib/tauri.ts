import { invoke } from '@tauri-apps/api/core'

/** Ping the Rust backend to verify IPC bridge. */
export async function ping(): Promise<string> {
  return invoke<string>('ping')
}
