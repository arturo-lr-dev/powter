import { useState } from 'react'
import { BlockContainer } from './BlockContainer'
import type { Block, ErrorMetadata } from '../../types/block'

interface ErrorBlockProps {
  block: Block
  isFocused?: boolean
  onPin?: () => void
  onCollapse?: () => void
  onRetry?: () => void
}

export function ErrorBlock({ block, isFocused, onPin, onCollapse, onRetry }: ErrorBlockProps) {
  const [showStack, setShowStack] = useState(false)

  let meta: ErrorMetadata | null = null
  try {
    meta = block.metadata ? (JSON.parse(block.metadata) as ErrorMetadata) : null
  } catch {
    // ignore
  }

  const errorType = meta?.errorType ?? 'ERROR'
  const message = meta?.message ?? block.content
  const stack = meta?.stackTrace

  const handleCopy = () => {
    navigator.clipboard
      .writeText(`${errorType}: ${message}${stack ? `\n\n${stack}` : ''}`)
      .catch(console.error)
  }

  return (
    <BlockContainer
      id={block.id}
      type="error"
      timestamp={block.createdAt}
      isFocused={isFocused}
      isPinned={block.isPinned}
      isCollapsed={block.isCollapsed}
      onPin={onPin}
      onCollapse={onCollapse}
      onCopy={handleCopy}
    >
      {/* Error type badge */}
      <div className="inline-block px-2 py-0.5 text-[10px] font-mono uppercase bg-[var(--accent-red,#ef4444)]/10 text-[var(--accent-red,#ef4444)] rounded-[2px] mb-2">
        {errorType}
      </div>

      {/* Message */}
      <p className="text-xs font-mono text-[var(--text-primary)] whitespace-pre-wrap leading-relaxed mb-2">
        {message}
      </p>

      {/* Stack trace toggle */}
      {stack && (
        <>
          <button
            onClick={() => setShowStack((v) => !v)}
            className="text-[10px] font-mono text-[var(--accent-cyan)] hover:underline"
          >
            {showStack ? 'Hide' : 'Show'} stack trace
          </button>
          {showStack && (
            <pre className="mt-2 text-[11px] font-mono bg-[var(--bg-void)] rounded-[3px] px-2 py-1.5 overflow-x-auto text-[var(--text-secondary)] max-h-48 overflow-y-auto">
              {stack}
            </pre>
          )}
        </>
      )}

      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-2 text-[10px] font-mono text-[var(--text-secondary)] border border-[var(--border-subtle)] px-2 py-0.5 rounded-[3px] hover:border-[var(--accent-cyan)] hover:text-[var(--accent-cyan)] transition-colors"
        >
          Retry
        </button>
      )}
    </BlockContainer>
  )
}
