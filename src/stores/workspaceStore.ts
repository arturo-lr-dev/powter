import { create } from 'zustand'
import type { Workspace } from '../types/workspace'

interface WorkspaceState {
  workspaces: Workspace[]
  activeWorkspaceId: string | null
  activeWorkspace: Workspace | null
  loading: boolean
  setWorkspaces: (workspaces: Workspace[]) => void
  setActiveWorkspaceId: (id: string | null) => void
  setLoading: (loading: boolean) => void
  addWorkspace: (workspace: Workspace) => void
  removeWorkspace: (id: string) => void
  updateWorkspace: (id: string, updates: Partial<Workspace>) => void
}

export const useWorkspaceStore = create<WorkspaceState>((set, get) => ({
  workspaces: [],
  activeWorkspaceId: null,
  get activeWorkspace() {
    const { workspaces, activeWorkspaceId } = get()
    return workspaces.find((w) => w.id === activeWorkspaceId) ?? null
  },
  loading: false,
  setWorkspaces: (workspaces) => set({ workspaces }),
  setActiveWorkspaceId: (id) => set({ activeWorkspaceId: id }),
  setLoading: (loading) => set({ loading }),
  addWorkspace: (workspace) => set((s) => ({ workspaces: [...s.workspaces, workspace] })),
  removeWorkspace: (id) => set((s) => ({ workspaces: s.workspaces.filter((w) => w.id !== id) })),
  updateWorkspace: (id, updates) =>
    set((s) => ({
      workspaces: s.workspaces.map((w) => (w.id === id ? { ...w, ...updates } : w)),
    })),
}))
