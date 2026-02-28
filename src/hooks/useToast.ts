import { useEffect, useCallback } from 'react'
import { useNotificationStore } from '../stores/notificationStore'
import { onEvent, TauriEvents } from '../lib/events'
import type { AppNotification } from '../types/notification'
import { create } from 'zustand'

interface ToastState {
  toasts: AppNotification[]
  showToast: (n: AppNotification) => void
  dismissToast: (id: string) => void
}

/** Separate Zustand store for ephemeral toast queue (max 3 visible). */
export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  showToast: (n) =>
    set((s) => ({ toasts: [n, ...s.toasts].slice(0, 3) })),
  dismissToast: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))

/** Hook that wires backend notification events into the toast queue. */
export function useToastListener() {
  const { showToast } = useToastStore()
  const { addNotification, dndEnabled } = useNotificationStore()

  useEffect(() => {
    let unlisten: (() => void) | undefined

    onEvent<AppNotification>(TauriEvents.NOTIFICATION_CREATED, (payload) => {
      addNotification(payload)
      // Only show toasts for high/critical (or critical in DND)
      const shouldToast =
        payload.priority === 'critical' ||
        (payload.priority === 'high' && !dndEnabled)
      if (shouldToast) {
        showToast(payload)
      }
    }).then((fn) => {
      unlisten = fn
    })

    return () => unlisten?.()
  }, [showToast, addNotification, dndEnabled])
}
