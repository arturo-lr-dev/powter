import { BlockContainer } from './BlockContainer'
import type { Block, ResponseMetadata } from '../../types/block'

interface ResponseBlockProps {
  block: Block
  isFocused?: boolean
  onPin?: () => void
  onCollapse?: () => void
}

/** Minimal markdown-like renderer (headings, bold, inline code, code blocks, lists). */
function SimpleMarkdown({ text }: { text: string }) {
  // Split into lines and render with basic styling
  const lines = text.split('\n')

  return (
    <div className="text-xs font-mono text-[var(--text-primary)] leading-relaxed space-y-1">
      {lines.map((line, i) => {
        if (line.startsWith('### '))
          return (
            <p key={i} className="font-bold text-[var(--text-primary)] mt-2">
              {line.slice(4)}
            </p>
          )
        if (line.startsWith('## '))
          return (
            <p key={i} className="font-bold text-[var(--text-primary)] text-sm mt-3">
              {line.slice(3)}
            </p>
          )
        if (line.startsWith('# '))
          return (
            <p key={i} className="font-bold text-[var(--text-primary)] text-base mt-4">
              {line.slice(2)}
            </p>
          )
        if (line.startsWith('- ') || line.startsWith('* '))
          return (
            <p key={i} className="pl-3">
              <span className="text-[var(--accent-cyan)]">·</span> {line.slice(2)}
            </p>
          )
        if (line === '')
          return <div key={i} className="h-1" />
        // Inline code substitution
        const parts = line.split(/(`[^`]+`)/)
        return (
          <p key={i}>
            {parts.map((part, j) =>
              part.startsWith('`') && part.endsWith('`') ? (
                <code
                  key={j}
                  className="bg-[var(--bg-void)] text-[var(--accent-cyan)] px-1 rounded-[2px]"
                >
                  {part.slice(1, -1)}
                </code>
              ) : (
                part
              ),
            )}
          </p>
        )
      })}
    </div>
  )
}

export function ResponseBlock({ block, isFocused, onPin, onCollapse }: ResponseBlockProps) {
  let metadata: ResponseMetadata | null = null
  try {
    metadata = block.metadata ? (JSON.parse(block.metadata) as ResponseMetadata) : null
  } catch {
    // ignore
  }

  const isStreaming = metadata?.isStreaming ?? false

  const handleCopy = () => {
    navigator.clipboard.writeText(block.content).catch(console.error)
  }

  return (
    <BlockContainer
      id={block.id}
      type="response"
      timestamp={block.createdAt}
      isFocused={isFocused}
      isPinned={block.isPinned}
      isCollapsed={block.isCollapsed}
      onPin={onPin}
      onCollapse={onCollapse}
      onCopy={handleCopy}
    >
      <SimpleMarkdown text={block.content} />

      {isStreaming && (
        <span
          className="inline-block w-2 h-3 bg-[var(--accent-cyan)] ml-1 animate-pulse"
          aria-label="Streaming…"
        />
      )}

      {metadata?.model && (
        <div className="mt-2 flex items-center justify-between">
          <span className="text-[10px] font-mono text-[var(--text-ghost)] uppercase">
            {metadata.model}
          </span>
          {metadata.thinkingTokens != null && (
            <span className="text-[10px] font-mono text-[var(--text-ghost)]">
              {metadata.thinkingTokens.toLocaleString()} thinking tokens
            </span>
          )}
        </div>
      )}
    </BlockContainer>
  )
}
