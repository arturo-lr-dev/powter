import { useEffect, useState } from 'react'
import type { NotificationPriority } from '../../types/notification'

interface ToastProps {
  title: string
  body?: string | null
  priority: NotificationPriority
  duration?: number
  onDismiss: () => void
}

const borderColorByPriority: Record<NotificationPriority, string> = {
  critical: 'border-l-status-error',
  high: 'border-l-status-warning',
  medium: 'border-l-accent-blue',
  low: 'border-l-border-default',
}

export function Toast({ title, body, priority, duration = 5000, onDismiss }: ToastProps) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true))
    const timer = setTimeout(() => {
      setVisible(false)
      setTimeout(onDismiss, 200)
    }, duration)
    return () => clearTimeout(timer)
  }, [duration, onDismiss])

  return (
    <div
      role="alert"
      className={`glass pointer-events-auto w-80 border-l-2 ${borderColorByPriority[priority]} rounded-[var(--radius-sm)] p-3 shadow-[var(--shadow-md)] transition-all duration-[var(--duration-base)] ease-[var(--ease-out-expo)] ${
        visible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
      }`}
    >
      <p className="font-mono text-[length:var(--font-size-sm)] font-semibold text-text-primary">
        {title}
      </p>
      {body && (
        <p className="mt-1 font-mono text-[length:var(--font-size-xs)] text-text-secondary">
          {body}
        </p>
      )}
    </div>
  )
}
