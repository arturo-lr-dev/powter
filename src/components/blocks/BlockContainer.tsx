import type { ReactNode } from 'react'
import type { BlockType } from '../../types/block'

const BORDER_COLOR: Record<BlockType, string> = {
  prompt: 'var(--accent-cyan)',
  response: 'var(--accent-blue, #3b82f6)',
  file_edit: 'var(--accent-violet, #8b5cf6)',
  command: 'var(--accent-cyan)',
  tool_use: 'var(--accent-violet, #8b5cf6)',
  error: 'var(--accent-red, #ef4444)',
  permission: 'var(--accent-amber, #f59e0b)',
}

const TYPE_LABEL: Record<BlockType, string> = {
  prompt: 'PROMPT',
  response: 'RESPONSE',
  file_edit: 'FILE',
  command: 'COMMAND',
  tool_use: 'TOOL',
  error: 'ERROR',
  permission: 'PERMISSION',
}

interface BlockContainerProps {
  id: string
  type: BlockType
  timestamp?: number
  isFocused?: boolean
  isPinned?: boolean
  isCollapsed?: boolean
  onPin?: () => void
  onCollapse?: () => void
  onCopy?: () => void
  children: ReactNode
}

export function BlockContainer({
  id,
  type,
  timestamp,
  isFocused = false,
  isPinned = false,
  isCollapsed = false,
  onPin,
  onCollapse,
  onCopy,
  children,
}: BlockContainerProps) {
  const borderColor = BORDER_COLOR[type]
  const label = TYPE_LABEL[type]

  const formattedTime = timestamp
    ? new Date(timestamp).toLocaleTimeString('en-US', { hour12: false })
    : null

  return (
    <article
      id={id}
      data-block-type={type}
      tabIndex={0}
      className={[
        'relative bg-[var(--bg-surface)] rounded-[3px] transition-all duration-150 outline-none group',
        'border border-[var(--border-subtle)] border-t-2',
        isFocused ? 'ring-1 ring-[var(--accent-cyan)] ring-offset-1 ring-offset-[var(--bg-void)]' : '',
        'hover:bg-[var(--bg-elevated)]',
        'focus-visible:ring-1 focus-visible:ring-[var(--accent-cyan)]',
      ]
        .filter(Boolean)
        .join(' ')}
      style={{ borderTopColor: borderColor }}
    >
      {/* Block header */}
      <div className="flex items-center gap-2 px-3 py-1.5 border-b border-[var(--border-subtle)]">
        <span
          className="text-[10px] font-mono uppercase tracking-[0.08em] shrink-0"
          style={{ color: borderColor }}
        >
          {label}
        </span>

        {formattedTime && (
          <span className="text-[10px] font-mono text-[var(--text-ghost)] ml-auto">
            {formattedTime}
          </span>
        )}

        {/* Action buttons — visible on hover */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-2">
          {onCollapse && (
            <button
              onClick={onCollapse}
              aria-label={isCollapsed ? 'Expand block' : 'Collapse block'}
              className="text-[10px] font-mono text-[var(--text-ghost)] hover:text-[var(--text-primary)] px-1"
            >
              {isCollapsed ? '▶' : '▼'}
            </button>
          )}
          {onPin && (
            <button
              onClick={onPin}
              aria-label={isPinned ? 'Unpin block' : 'Pin block'}
              className={[
                'text-[10px] font-mono px-1',
                isPinned
                  ? 'text-[var(--accent-cyan)]'
                  : 'text-[var(--text-ghost)] hover:text-[var(--text-primary)]',
              ].join(' ')}
            >
              ◈
            </button>
          )}
          {onCopy && (
            <button
              onClick={onCopy}
              aria-label="Copy block content"
              className="text-[10px] font-mono text-[var(--text-ghost)] hover:text-[var(--text-primary)] px-1"
            >
              ⎘
            </button>
          )}
        </div>
      </div>

      {/* Block body */}
      {!isCollapsed && <div className="px-3 py-2">{children}</div>}
    </article>
  )
}
