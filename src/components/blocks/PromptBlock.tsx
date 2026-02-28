import { BlockContainer } from './BlockContainer'
import type { Block } from '../../types/block'

interface PromptBlockProps {
  block: Block
  isFocused?: boolean
  onPin?: () => void
  onCollapse?: () => void
}

export function PromptBlock({ block, isFocused, onPin, onCollapse }: PromptBlockProps) {
  const handleCopy = () => {
    navigator.clipboard.writeText(block.content).catch(console.error)
  }

  return (
    <BlockContainer
      id={block.id}
      type="prompt"
      timestamp={block.createdAt}
      isFocused={isFocused}
      isPinned={block.isPinned}
      isCollapsed={block.isCollapsed}
      onPin={onPin}
      onCollapse={onCollapse}
      onCopy={handleCopy}
    >
      <p className="text-xs font-mono text-[var(--text-primary)] whitespace-pre-wrap leading-relaxed">
        {block.content}
      </p>
    </BlockContainer>
  )
}
