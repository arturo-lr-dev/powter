import '@testing-library/jest-dom/vitest'
import { vi } from 'vitest'

// Mock Tauri IPC invoke
vi.mock('@tauri-apps/api/core', () => ({
  invoke: vi.fn(async (cmd: string) => {
    if (cmd === 'ping') return 'pong'
    throw new Error(`Unknown command: ${cmd}`)
  }),
}))

// Mock Tauri event listener
vi.mock('@tauri-apps/api/event', () => ({
  listen: vi.fn(async () => () => {}),
}))
