import { useState, useRef, useCallback } from 'react'
import { SendHorizonal } from 'lucide-react'
import { IconButton } from '../shared/IconButton'

interface PromptInputProps {
  workspaceName?: string
  workspacePath?: string
  branch?: string
  disabled?: boolean
  onSubmit?: (value: string) => void
}

export function PromptInput({
  workspaceName = 'workspace',
  workspacePath = '~',
  branch = 'main',
  disabled = false,
  onSubmit,
}: PromptInputProps) {
  const [value, setValue] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const handleSubmit = useCallback(() => {
    const trimmed = value.trim()
    if (!trimmed || disabled) return
    onSubmit?.(trimmed)
    setValue('')
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }, [value, disabled, onSubmit])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        handleSubmit()
      }
    },
    [handleSubmit],
  )

  const handleInput = useCallback(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`
  }, [])

  return (
    <div className="border-t border-border-default bg-bg-deep px-3 py-2">
      <div className="mb-1 font-mono text-[length:var(--font-size-xs)] text-accent-cyan">
        {workspaceName}{' '}
        <span className="text-text-muted">
          {workspacePath} ({branch})
        </span>{' '}
        <span className="text-accent-cyan">{'\u276F'}</span>
      </div>
      <div className="flex items-end gap-2">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onInput={handleInput}
          placeholder="Type a message..."
          disabled={disabled}
          rows={1}
          className="w-full resize-none rounded-[var(--radius-sm)] border border-border-default bg-bg-surface px-3 py-1.5 font-mono text-[length:var(--font-size-sm)] text-text-primary caret-accent-cyan outline-none transition-all duration-[var(--duration-base)] placeholder:text-text-muted focus:border-border-active focus:shadow-[0_0_0_1px_var(--color-glow-primary),0_0_15px_-3px_var(--color-glow-primary)] disabled:opacity-40"
          aria-label="Prompt input"
        />
        <IconButton
          icon={<SendHorizonal size={16} />}
          label="Send (Cmd+Enter)"
          onClick={handleSubmit}
          disabled={disabled || !value.trim()}
        />
      </div>
      <div className="mt-1 text-right font-mono text-[length:var(--font-size-xs)] text-text-muted">
        {value.length > 0 ? `${value.length} chars` : null}
      </div>
    </div>
  )
}
