import { useEffect, useRef } from 'react'
import { useToastStore, useToastListener } from '../../hooks/useToast'
import { respondPermission } from '../../lib/tauri'
import type { AppNotification, NotificationPriority } from '../../types/notification'

const PRIORITY_COLOR: Record<NotificationPriority, string> = {
  critical: 'border-[var(--accent-red,#ef4444)]',
  high: 'border-[var(--accent-amber,#f59e0b)]',
  medium: 'border-[var(--accent-blue,#3b82f6)]',
  low: 'border-[var(--border-subtle)]',
}

const AUTO_DISMISS_MS: Record<NotificationPriority, number | null> = {
  critical: null,
  high: 10_000,
  medium: 5_000,
  low: 3_000,
}

interface ToastProps {
  notification: AppNotification
  onDismiss: (id: string) => void
}

function Toast({ notification: n, onDismiss }: ToastProps) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const dismissMs = AUTO_DISMISS_MS[n.priority]

  const startTimer = () => {
    if (dismissMs == null) return
    timerRef.current = setTimeout(() => onDismiss(n.id), dismissMs)
  }

  const clearTimer = () => {
    if (timerRef.current) clearTimeout(timerRef.current)
  }

  useEffect(() => {
    startTimer()
    return clearTimer
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const handleApprove = async () => {
    if (n.action?.type === 'approve_permission') {
      await respondPermission('', n.action.requestId, true)
      onDismiss(n.id)
    }
  }

  const handleDeny = async () => {
    if (n.action?.type === 'approve_permission') {
      await respondPermission('', n.action.requestId, false)
      onDismiss(n.id)
    }
  }

  return (
    <div
      role="alert"
      aria-live="assertive"
      className={[
        'w-72 bg-[var(--bg-elevated)] border border-l-2 rounded-[3px] shadow-xl p-3',
        'animate-slide-in-right',
        PRIORITY_COLOR[n.priority],
      ].join(' ')}
      onMouseEnter={clearTimer}
      onMouseLeave={startTimer}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-mono text-[var(--text-primary)] font-semibold leading-snug">
          {n.title}
        </p>
        <button
          onClick={() => onDismiss(n.id)}
          className="text-[var(--text-ghost)] hover:text-[var(--text-primary)] font-mono text-[10px] shrink-0"
          aria-label="Dismiss"
        >
          ✕
        </button>
      </div>

      {n.body && (
        <p className="text-[11px] font-mono text-[var(--text-secondary)] mt-1 leading-snug">
          {n.body}
        </p>
      )}

      {n.action?.type === 'approve_permission' && (
        <div className="flex gap-2 mt-2">
          <button
            onClick={handleApprove}
            className="flex-1 py-1 text-[10px] font-mono bg-[var(--accent-cyan)] text-black rounded-[3px] hover:brightness-110 active:scale-[0.98]"
          >
            Approve
          </button>
          <button
            onClick={handleDeny}
            className="flex-1 py-1 text-[10px] font-mono border border-[var(--border-subtle)] text-[var(--text-secondary)] rounded-[3px] hover:border-[var(--accent-red,#ef4444)] active:scale-[0.98]"
          >
            Deny
          </button>
        </div>
      )}
    </div>
  )
}

/** Render active toasts in the bottom-right of the screen. */
export function ToastContainer() {
  useToastListener()
  const { toasts, dismissToast } = useToastStore()

  if (!toasts.length) return null

  return (
    <div
      className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 items-end"
      aria-label="Notifications"
    >
      {toasts.map((t) => (
        <Toast key={t.id} notification={t} onDismiss={dismissToast} />
      ))}
    </div>
  )
}
