import { BlockContainer } from './BlockContainer'
import type { Block, ToolUseMetadata } from '../../types/block'

interface ToolUseBlockProps {
  block: Block
  isFocused?: boolean
  onPin?: () => void
  onCollapse?: () => void
}

export function ToolUseBlock({ block, isFocused, onPin, onCollapse }: ToolUseBlockProps) {
  let meta: ToolUseMetadata | null = null
  try {
    meta = block.metadata ? (JSON.parse(block.metadata) as ToolUseMetadata) : null
  } catch {
    // ignore
  }

  const toolName = meta?.toolName ?? block.content
  const input = meta?.toolInput
  const output = meta?.toolOutput
  const duration = meta?.durationMs
  const isError = meta?.isError ?? false

  return (
    <BlockContainer
      id={block.id}
      type="tool_use"
      timestamp={block.createdAt}
      isFocused={isFocused}
      isPinned={block.isPinned}
      isCollapsed={block.isCollapsed}
      onPin={onPin}
      onCollapse={onCollapse}
    >
      {/* Tool name */}
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xs font-mono text-[var(--accent-violet,#8b5cf6)]">{toolName}</span>
        {duration != null && (
          <span className="text-[10px] font-mono text-[var(--text-ghost)]">
            {duration < 1000 ? `${duration}ms` : `${(duration / 1000).toFixed(1)}s`}
          </span>
        )}
        {isError && (
          <span className="text-[10px] font-mono text-[var(--accent-red,#ef4444)]">ERROR</span>
        )}
      </div>

      {/* Input */}
      {input != null && (
        <div className="mb-2">
          <p className="text-[10px] font-mono text-[var(--text-ghost)] mb-1">INPUT</p>
          <pre className="text-[11px] font-mono bg-[var(--bg-void)] rounded-[3px] px-2 py-1.5 overflow-x-auto text-[var(--text-secondary)] max-h-32 overflow-y-auto">
            {JSON.stringify(input, null, 2)}
          </pre>
        </div>
      )}

      {/* Output */}
      {output != null && (
        <div>
          <p className="text-[10px] font-mono text-[var(--text-ghost)] mb-1">OUTPUT</p>
          <pre className="text-[11px] font-mono bg-[var(--bg-void)] rounded-[3px] px-2 py-1.5 overflow-x-auto text-[var(--text-secondary)] max-h-32 overflow-y-auto">
            {output}
          </pre>
        </div>
      )}
    </BlockContainer>
  )
}
