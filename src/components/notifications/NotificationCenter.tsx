import { useState } from 'react'
import { useNotificationStore } from '../../stores/notificationStore'
import { useGroupedNotifications } from '../../hooks/useGroupedNotifications'
import type { AppNotification, NotificationPriority } from '../../types/notification'

const PRIORITY_ICON: Record<NotificationPriority, string> = {
  critical: '◉',
  high: '▲',
  medium: '●',
  low: '○',
}

const PRIORITY_COLOR: Record<NotificationPriority, string> = {
  critical: 'text-[var(--accent-red,#ef4444)]',
  high: 'text-[var(--accent-amber,#f59e0b)]',
  medium: 'text-[var(--accent-blue,#3b82f6)]',
  low: 'text-[var(--text-ghost)]',
}

type FilterTab = 'all' | NotificationPriority

export function NotificationCenter() {
  const { notifications, unreadCount, markRead, markAllRead, toggleDnd, dndEnabled } =
    useNotificationStore()
  const [filter, setFilter] = useState<FilterTab>('all')

  const filtered =
    filter === 'all' ? notifications : notifications.filter((n) => n.priority === filter)

  const grouped = useGroupedNotifications(filtered)
  const count = unreadCount()

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-[var(--text-primary)]">NOTIFICATIONS</span>
          {count > 0 && (
            <span className="text-[10px] font-mono bg-[var(--accent-red,#ef4444)] text-white px-1.5 py-0.5 rounded-full">
              {count}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={toggleDnd}
            aria-label={dndEnabled ? 'Disable Do Not Disturb' : 'Enable Do Not Disturb'}
            className={[
              'text-[10px] font-mono uppercase px-2 py-0.5 rounded-[3px] border transition-colors',
              dndEnabled
                ? 'border-[var(--accent-amber,#f59e0b)] text-[var(--accent-amber,#f59e0b)]'
                : 'border-[var(--border-subtle)] text-[var(--text-ghost)] hover:text-[var(--text-secondary)]',
            ].join(' ')}
          >
            DND
          </button>
          {count > 0 && (
            <button
              onClick={markAllRead}
              className="text-[10px] font-mono text-[var(--text-ghost)] hover:text-[var(--accent-cyan)] transition-colors"
            >
              Mark all read
            </button>
          )}
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 px-3 py-1.5 border-b border-[var(--border-subtle)]">
        {(['all', 'critical', 'high', 'medium', 'low'] as FilterTab[]).map((t) => (
          <button
            key={t}
            onClick={() => setFilter(t)}
            className={[
              'text-[10px] font-mono px-2 py-0.5 rounded-[3px] uppercase transition-colors',
              filter === t
                ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                : 'text-[var(--text-ghost)] hover:text-[var(--text-secondary)]',
            ].join(' ')}
          >
            {t}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {grouped.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-[var(--text-ghost)]">
            <span className="text-2xl mb-2">◌</span>
            <p className="text-xs font-mono">No notifications</p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)]">
            {grouped.map((group) => (
              <NotificationGroupItem
                key={group.key}
                notification={group.latest}
                count={group.count}
                onRead={markRead}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

interface NotificationGroupItemProps {
  notification: AppNotification
  count: number
  onRead: (id: string) => void
}

function NotificationGroupItem({ notification: n, count, onRead }: NotificationGroupItemProps) {
  const icon = PRIORITY_ICON[n.priority]
  const color = PRIORITY_COLOR[n.priority]
  const time = new Date(n.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })

  return (
    <button
      className={[
        'w-full text-left px-3 py-2.5 hover:bg-[var(--bg-elevated)] transition-colors group',
        !n.isRead ? 'bg-[var(--bg-surface)]' : '',
      ].join(' ')}
      onClick={() => onRead(n.id)}
    >
      <div className="flex items-start gap-2">
        <span className={`text-xs font-mono shrink-0 mt-0.5 ${color}`}>{icon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span
              className={[
                'text-xs font-mono truncate',
                !n.isRead ? 'text-[var(--text-primary)] font-semibold' : 'text-[var(--text-secondary)]',
              ].join(' ')}
            >
              {count > 1 ? `(${count}) ` : ''}{n.title}
            </span>
            <span className="text-[10px] font-mono text-[var(--text-ghost)] shrink-0 ml-auto">
              {time}
            </span>
          </div>
          {n.body && (
            <p className="text-[11px] font-mono text-[var(--text-ghost)] truncate mt-0.5">
              {n.body}
            </p>
          )}
        </div>
        {!n.isRead && (
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-cyan)] shrink-0 mt-1.5" />
        )}
      </div>
    </button>
  )
}
