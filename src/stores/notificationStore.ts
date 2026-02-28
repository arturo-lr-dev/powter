import { create } from 'zustand'
import type { AppNotification, NotificationPriority } from '../types/notification'
import { listNotifications, markNotificationRead, clearNotifications } from '../lib/tauri'

interface NotificationState {
  notifications: AppNotification[]
  dndEnabled: boolean

  // Derived
  unreadCount: () => number
  unreadByWorkspace: (workspaceId: string) => number

  // Mutations
  setNotifications: (items: AppNotification[]) => void
  addNotification: (n: AppNotification) => void
  markRead: (id: string) => void
  markAllRead: () => void
  clearAll: (workspaceId: string) => void
  clearByWorkspace: (workspaceId: string) => void
  toggleDnd: () => void

  // Filters
  getByPriority: (priority: NotificationPriority) => AppNotification[]
  getByCategory: (category: string) => AppNotification[]

  // Backend sync
  loadForWorkspace: (workspaceId: string) => Promise<void>
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [],
  dndEnabled: false,

  unreadCount: () => get().notifications.filter((n) => !n.isRead).length,
  unreadByWorkspace: (workspaceId) =>
    get().notifications.filter((n) => n.workspaceId === workspaceId && !n.isRead).length,

  setNotifications: (items) => set({ notifications: items }),

  addNotification: (n) =>
    set((s) => ({
      notifications: [n, ...s.notifications].slice(0, 200),
    })),

  markRead: (id) => {
    set((s) => ({
      notifications: s.notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
    }))
    markNotificationRead(id).catch(console.error)
  },

  markAllRead: () =>
    set((s) => ({
      notifications: s.notifications.map((n) => ({ ...n, isRead: true })),
    })),

  clearAll: (workspaceId) => {
    set((s) => ({
      notifications: s.notifications.filter((n) => n.workspaceId !== workspaceId),
    }))
    clearNotifications(workspaceId).catch(console.error)
  },

  clearByWorkspace: (workspaceId) => {
    set((s) => ({
      notifications: s.notifications.filter((n) => n.workspaceId !== workspaceId),
    }))
  },

  toggleDnd: () => set((s) => ({ dndEnabled: !s.dndEnabled })),

  getByPriority: (priority) => get().notifications.filter((n) => n.priority === priority),
  getByCategory: (category) => get().notifications.filter((n) => n.category === category),

  loadForWorkspace: async (workspaceId) => {
    const items = await listNotifications(workspaceId)
    const typed: AppNotification[] = items.map((n) => ({
      ...n,
      agentName: null,
      action: null,
    }))
    set((s) => {
      const existing = s.notifications.filter((n) => n.workspaceId !== workspaceId)
      return { notifications: [...typed, ...existing].slice(0, 200) }
    })
  },
}))
