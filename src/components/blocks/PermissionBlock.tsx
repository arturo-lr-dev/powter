import { useEffect, useRef } from 'react'
import { BlockContainer } from './BlockContainer'
import { respondPermission } from '../../lib/tauri'
import { useBlockStore } from '../../stores/blockStore'
import type { Block, PermissionMetadata } from '../../types/block'

interface PermissionBlockProps {
  block: Block
  agentId: string
  isFocused?: boolean
  onPin?: () => void
  onCollapse?: () => void
}

export function PermissionBlock({
  block,
  agentId,
  isFocused,
  onPin,
  onCollapse,
}: PermissionBlockProps) {
  const { updateBlock } = useBlockStore()
  const approveRef = useRef<HTMLButtonElement>(null)

  let meta: PermissionMetadata | null = null
  try {
    meta = block.metadata ? (JSON.parse(block.metadata) as PermissionMetadata) : null
  } catch {
    // ignore
  }

  const toolName = meta?.toolName ?? 'unknown'
  const description = meta?.description ?? block.content
  const status = meta?.status ?? 'pending'
  const requestId = meta?.requestId ?? ''

  // Auto-scroll and focus approve button when a new pending permission appears
  useEffect(() => {
    if (status === 'pending') {
      approveRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      approveRef.current?.focus()
    }
  }, [status])

  // Cmd+Enter to approve when focused
  useEffect(() => {
    if (status !== 'pending') return
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault()
        handleApprove()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const handleApprove = async () => {
    await respondPermission(agentId, requestId, true)
    const newMeta: PermissionMetadata = { ...meta!, status: 'approved' }
    updateBlock(block.id, { metadata: JSON.stringify(newMeta) })
  }

  const handleDeny = async () => {
    await respondPermission(agentId, requestId, false)
    const newMeta: PermissionMetadata = { ...meta!, status: 'denied' }
    updateBlock(block.id, { metadata: JSON.stringify(newMeta) })
  }

  const STATUS_DISPLAY: Record<string, { label: string; color: string }> = {
    pending: { label: '◉ WAITING', color: 'var(--accent-amber,#f59e0b)' },
    approved: { label: '✓ APPROVED', color: 'var(--accent-green,#22c55e)' },
    denied: { label: '✗ DENIED', color: 'var(--accent-red,#ef4444)' },
  }
  const display = STATUS_DISPLAY[status] ?? STATUS_DISPLAY.pending

  return (
    <BlockContainer
      id={block.id}
      type="permission"
      timestamp={block.createdAt}
      isFocused={isFocused}
      isPinned={block.isPinned}
      isCollapsed={block.isCollapsed}
      onPin={onPin}
      onCollapse={onCollapse}
    >
      {/* Status indicator */}
      <div className="flex items-center gap-2 mb-3">
        <span className="text-[10px] font-mono uppercase" style={{ color: display.color }}>
          {display.label}
        </span>
        <span className="text-[10px] font-mono text-[var(--text-ghost)] uppercase">{toolName}</span>
      </div>

      {/* Description */}
      <p className="text-xs font-mono text-[var(--text-primary)] mb-3 leading-relaxed">
        {description}
      </p>

      {/* Actions */}
      {status === 'pending' && (
        <div className="flex items-center gap-2">
          <button
            ref={approveRef}
            onClick={handleApprove}
            className="px-4 py-1.5 text-xs font-mono bg-[var(--accent-cyan)] text-black rounded-[3px] hover:brightness-110 active:scale-[0.98] transition-all focus:outline-none focus:ring-1 focus:ring-[var(--accent-cyan)] focus:ring-offset-1"
          >
            Approve
          </button>
          <button
            onClick={handleDeny}
            className="px-4 py-1.5 text-xs font-mono text-[var(--text-secondary)] border border-[var(--border-subtle)] rounded-[3px] hover:border-[var(--accent-red,#ef4444)] hover:text-[var(--accent-red,#ef4444)] active:scale-[0.98] transition-all"
          >
            Deny
          </button>
          <span className="text-[10px] font-mono text-[var(--text-ghost)] ml-2">
            Cmd+Enter to approve
          </span>
        </div>
      )}
    </BlockContainer>
  )
}
