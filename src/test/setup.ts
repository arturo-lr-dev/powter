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

// Mock react-hotkeys-hook to avoid DOM keyboard binding issues in tests
vi.mock('react-hotkeys-hook', () => ({
  useHotkeys: vi.fn(),
}))

// Polyfill ResizeObserver for cmdk in jsdom
globalThis.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof globalThis.ResizeObserver

// Polyfill scrollIntoView for cmdk in jsdom
Element.prototype.scrollIntoView = vi.fn()
