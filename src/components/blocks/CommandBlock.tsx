import { useState } from 'react'
import { BlockContainer } from './BlockContainer'
import type { Block, CommandMetadata } from '../../types/block'

interface CommandBlockProps {
  block: Block
  isFocused?: boolean
  onPin?: () => void
  onCollapse?: () => void
}

export function CommandBlock({ block, isFocused, onPin, onCollapse }: CommandBlockProps) {
  const [showAll, setShowAll] = useState(false)

  let meta: CommandMetadata | null = null
  try {
    meta = block.metadata ? (JSON.parse(block.metadata) as CommandMetadata) : null
  } catch {
    // ignore
  }

  const command = meta?.command ?? block.content
  const exitCode = meta?.exitCode
  const duration = meta?.durationMs
  const output = meta?.ansiOutput ?? ''
  const outputLines = output.split('\n')
  const PREVIEW_LINES = 20
  const isTruncated = outputLines.length > PREVIEW_LINES

  const handleCopy = () => {
    navigator.clipboard.writeText(command).catch(console.error)
  }

  return (
    <BlockContainer
      id={block.id}
      type="command"
      timestamp={block.createdAt}
      isFocused={isFocused}
      isPinned={block.isPinned}
      isCollapsed={block.isCollapsed}
      onPin={onPin}
      onCollapse={onCollapse}
      onCopy={handleCopy}
    >
      {/* Terminal chrome */}
      <div className="flex items-center gap-1 mb-2">
        <span className="w-2 h-2 rounded-full bg-[var(--accent-red,#ef4444)] opacity-60" />
        <span className="w-2 h-2 rounded-full bg-[var(--accent-amber,#f59e0b)] opacity-60" />
        <span className="w-2 h-2 rounded-full bg-[var(--accent-cyan)] opacity-60" />
      </div>

      {/* Command line */}
      <div className="flex items-center gap-2 bg-[var(--bg-void)] rounded-[3px] px-3 py-1.5 mb-2">
        <span className="text-[var(--accent-cyan)] font-mono text-xs select-none">$</span>
        <span className="font-mono text-xs text-[var(--text-primary)] break-all">{command}</span>
      </div>

      {/* Exit code + duration */}
      {(exitCode != null || duration != null) && (
        <div className="flex items-center gap-3 mb-2">
          {exitCode != null && (
            <span
              className={[
                'text-[10px] font-mono uppercase',
                exitCode === 0 ? 'text-[var(--accent-green,#22c55e)]' : 'text-[var(--accent-red,#ef4444)]',
              ].join(' ')}
            >
              {exitCode === 0 ? '✓' : '✗'} {exitCode}
            </span>
          )}
          {duration != null && (
            <span className="text-[10px] font-mono text-[var(--text-ghost)]">
              {duration < 1000 ? `${duration}ms` : `${(duration / 1000).toFixed(1)}s`}
            </span>
          )}
        </div>
      )}

      {/* Output */}
      {output && (
        <pre className="bg-[var(--bg-void)] rounded-[3px] px-3 py-2 text-[11px] font-mono text-[var(--text-secondary)] overflow-x-auto whitespace-pre-wrap max-h-80 overflow-y-auto">
          {showAll ? output : outputLines.slice(0, PREVIEW_LINES).join('\n')}
        </pre>
      )}

      {isTruncated && !showAll && (
        <button
          onClick={() => setShowAll(true)}
          className="mt-1 text-[10px] font-mono text-[var(--accent-cyan)] hover:underline"
        >
          Show all {outputLines.length} lines
        </button>
      )}
    </BlockContainer>
  )
}
