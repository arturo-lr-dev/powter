import { create } from 'zustand'

interface UiState {
  sidebarOpen: boolean
  commandPaletteOpen: boolean
  toggleSidebar: () => void
  toggleCommandPalette: () => void
}

export const useUiStore = create<UiState>((set) => ({
  sidebarOpen: true,
  commandPaletteOpen: false,
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  toggleCommandPalette: () => set((s) => ({ commandPaletteOpen: !s.commandPaletteOpen })),
}))
