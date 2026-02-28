import { useState } from 'react'
import { BlockContainer } from './BlockContainer'
import type { Block, FileEditMetadata } from '../../types/block'

interface FileEditBlockProps {
  block: Block
  isFocused?: boolean
  onPin?: () => void
  onCollapse?: () => void
}

function DiffView({ before, after }: { before: string; after: string }) {
  const beforeLines = before.split('\n')
  const afterLines = after.split('\n')
  const maxLen = Math.max(beforeLines.length, afterLines.length)

  const rows: { lineNo: number; type: 'add' | 'del' | 'ctx'; text: string }[] = []
  for (let i = 0; i < maxLen; i++) {
    const b = beforeLines[i]
    const a = afterLines[i]
    if (b === a) {
      rows.push({ lineNo: i + 1, type: 'ctx', text: b ?? '' })
    } else {
      if (b != null) rows.push({ lineNo: i + 1, type: 'del', text: b })
      if (a != null) rows.push({ lineNo: i + 1, type: 'add', text: a })
    }
  }

  return (
    <pre className="text-[11px] font-mono overflow-x-auto bg-[var(--bg-void)] rounded-[3px] p-2">
      {rows.map((row, i) => (
        <div
          key={i}
          className={[
            'flex gap-2',
            row.type === 'add' ? 'bg-green-900/20 text-green-400' : '',
            row.type === 'del' ? 'bg-red-900/20 text-red-400 line-through opacity-60' : '',
            row.type === 'ctx' ? 'text-[var(--text-secondary)]' : '',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          <span className="text-[var(--text-ghost)] select-none w-8 text-right shrink-0">
            {row.lineNo}
          </span>
          <span>{row.type === 'add' ? '+ ' : row.type === 'del' ? '- ' : '  '}{row.text}</span>
        </div>
      ))}
    </pre>
  )
}

export function FileEditBlock({ block, isFocused, onPin, onCollapse }: FileEditBlockProps) {
  const [showFull, setShowFull] = useState(false)

  let meta: FileEditMetadata | null = null
  try {
    meta = block.metadata ? (JSON.parse(block.metadata) as FileEditMetadata) : null
  } catch {
    // ignore
  }

  const filePath = meta?.filePath ?? block.content
  const editType = meta?.editType ?? 'read'

  const EDIT_BADGE: Record<string, { label: string; color: string }> = {
    read: { label: 'READ', color: 'var(--text-ghost)' },
    write: { label: 'WRITE', color: 'var(--accent-blue, #3b82f6)' },
    edit: { label: 'EDIT', color: 'var(--accent-violet, #8b5cf6)' },
  }
  const badge = EDIT_BADGE[editType] ?? EDIT_BADGE.read

  const handleCopy = () => {
    navigator.clipboard.writeText(meta?.afterContent ?? block.content).catch(console.error)
  }

  return (
    <BlockContainer
      id={block.id}
      type="file_edit"
      timestamp={block.createdAt}
      isFocused={isFocused}
      isPinned={block.isPinned}
      isCollapsed={block.isCollapsed}
      onPin={onPin}
      onCollapse={onCollapse}
      onCopy={handleCopy}
    >
      {/* File path */}
      <div className="flex items-center gap-2 mb-2">
        <span className="text-[10px] font-mono" style={{ color: badge.color }}>
          [{badge.label}]
        </span>
        <code className="text-xs font-mono text-[var(--text-primary)] break-all">{filePath}</code>
      </div>

      {/* Diff or content */}
      {editType === 'edit' && meta?.beforeContent != null && meta?.afterContent != null ? (
        <DiffView before={meta.beforeContent} after={meta.afterContent} />
      ) : (
        <>
          <pre
            className={[
              'text-[11px] font-mono bg-[var(--bg-void)] rounded-[3px] p-2 overflow-x-auto whitespace-pre-wrap text-[var(--text-secondary)]',
              !showFull ? 'max-h-48 overflow-y-auto' : '',
            ].join(' ')}
          >
            {meta?.afterContent ?? meta?.beforeContent ?? block.content}
          </pre>
          {!showFull && (
            <button
              onClick={() => setShowFull(true)}
              className="mt-1 text-[10px] font-mono text-[var(--accent-cyan)] hover:underline"
            >
              Show full file
            </button>
          )}
        </>
      )}
    </BlockContainer>
  )
}
