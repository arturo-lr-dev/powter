import { create } from 'zustand'

type RightPanelTab = 'agents' | 'notifications' | 'config'
type Theme = 'dark' | 'light' | 'system'

interface PanelSizes {
  left: number
  right: number
}

interface UiState {
  sidebarExpanded: boolean
  toggleSidebar: () => void
  setSidebarExpanded: (expanded: boolean) => void

  rightPanelOpen: boolean
  rightPanelTab: RightPanelTab
  toggleRightPanel: () => void
  setRightPanelTab: (tab: RightPanelTab) => void

  panelSizes: PanelSizes
  setPanelSizes: (sizes: Partial<PanelSizes>) => void

  theme: Theme
  setTheme: (theme: Theme) => void

  commandPaletteOpen: boolean
  toggleCommandPalette: () => void
  setCommandPaletteOpen: (open: boolean) => void

  reduceEffects: boolean
  setReduceEffects: (reduce: boolean) => void
}

export const useUiStore = create<UiState>((set) => ({
  sidebarExpanded: false,
  toggleSidebar: () => set((s) => ({ sidebarExpanded: !s.sidebarExpanded })),
  setSidebarExpanded: (expanded) => set({ sidebarExpanded: expanded }),

  rightPanelOpen: true,
  rightPanelTab: 'agents',
  toggleRightPanel: () => set((s) => ({ rightPanelOpen: !s.rightPanelOpen })),
  setRightPanelTab: (tab) => set({ rightPanelTab: tab }),

  panelSizes: { left: 48, right: 320 },
  setPanelSizes: (sizes) => set((s) => ({ panelSizes: { ...s.panelSizes, ...sizes } })),

  theme: 'dark',
  setTheme: (theme) => set({ theme }),

  commandPaletteOpen: false,
  toggleCommandPalette: () => set((s) => ({ commandPaletteOpen: !s.commandPaletteOpen })),
  setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),

  reduceEffects: false,
  setReduceEffects: (reduce) => set({ reduceEffects: reduce }),
}))
