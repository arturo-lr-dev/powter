import { useMemo } from 'react'
import type { AppNotification } from '../types/notification'

export interface NotificationGroup {
  key: string
  category: string
  workspaceId: string | null
  count: number
  notifications: AppNotification[]
  latest: AppNotification
}

const WINDOW_MS = 5_000

/** Groups notifications by category + workspace within a 5-second sliding window. */
export function useGroupedNotifications(notifications: AppNotification[]): NotificationGroup[] {
  return useMemo(() => {
    const sorted = [...notifications].sort((a, b) => b.createdAt - a.createdAt)
    const groups: Map<string, NotificationGroup> = new Map()

    for (const n of sorted) {
      const key = `${n.category}::${n.workspaceId ?? 'global'}`
      const existing = groups.get(key)

      if (existing && Math.abs(existing.latest.createdAt - n.createdAt) <= WINDOW_MS) {
        existing.count++
        existing.notifications.push(n)
        // latest is the most recent
        if (n.createdAt > existing.latest.createdAt) {
          existing.latest = n
        }
      } else {
        groups.set(key, {
          key,
          category: n.category,
          workspaceId: n.workspaceId,
          count: 1,
          notifications: [n],
          latest: n,
        })
      }
    }

    return Array.from(groups.values()).sort((a, b) => b.latest.createdAt - a.latest.createdAt)
  }, [notifications])
}
