import { useState } from 'react'
import { useAgentStore } from '../../stores/agentStore'
import { BUILT_IN_TEMPLATES } from '../../types/agent-templates'
import type { AgentTemplate } from '../../types/agent-templates'

interface NewAgentDialogProps {
  workspaceId: string
  sessionId: string
  workingDirectory: string
  onClose: () => void
}

export function NewAgentDialog({
  workspaceId,
  sessionId,
  workingDirectory,
  onClose,
}: NewAgentDialogProps) {
  const { spawn } = useAgentStore()
  const [name, setName] = useState('Agent')
  const [model, setModel] = useState<'opus' | 'sonnet' | 'haiku'>('sonnet')
  const [systemPrompt, setSystemPrompt] = useState('')
  const [selectedTemplate, setSelectedTemplate] = useState<AgentTemplate | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const applyTemplate = (template: AgentTemplate) => {
    setSelectedTemplate(template)
    setModel(template.model as typeof model)
    setSystemPrompt(template.systemPrompt ?? '')
  }

  const handleStart = async () => {
    setLoading(true)
    setError(null)
    try {
      await spawn(workspaceId, sessionId, {
        name,
        model,
        systemPrompt: systemPrompt || null,
        mcpServers: selectedTemplate?.mcpServers ?? [],
        allowedTools: selectedTemplate?.allowedTools ?? null,
        maxTokenBudget: selectedTemplate?.maxTokenBudget ?? null,
        autoApproveRules: [],
        workingDirectory,
      })
      onClose()
    } catch (e) {
      setError(String(e))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-label="New agent"
    >
      <button className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-[520px] max-w-[96vw] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-[4px] p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-mono text-[var(--text-primary)]">NEW AGENT</h2>
          <button
            onClick={onClose}
            className="text-[var(--text-ghost)] hover:text-[var(--text-primary)] font-mono text-xs"
          >
            ✕
          </button>
        </div>

        {/* Templates */}
        <div className="mb-4">
          <p className="text-[10px] font-mono text-[var(--text-ghost)] uppercase mb-2">Template</p>
          <div className="grid grid-cols-3 gap-1.5">
            {BUILT_IN_TEMPLATES.map((t) => (
              <button
                key={t.id}
                onClick={() => applyTemplate(t)}
                className={[
                  'flex flex-col items-start p-2 rounded-[3px] border text-left transition-colors',
                  selectedTemplate?.id === t.id
                    ? 'border-[var(--accent-cyan)] bg-[var(--bg-surface)]'
                    : 'border-[var(--border-subtle)] hover:border-[var(--accent-cyan)]/50',
                ].join(' ')}
              >
                <span className="text-base mb-1">{t.icon}</span>
                <span className="text-[10px] font-mono text-[var(--text-primary)]">{t.name}</span>
                <span className="text-[10px] font-mono text-[var(--text-ghost)] truncate w-full">
                  {t.model}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Name */}
        <div className="mb-3">
          <label className="block text-[10px] font-mono text-[var(--text-ghost)] uppercase mb-1">
            Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-[var(--bg-void)] border border-[var(--border-subtle)] rounded-[3px] px-3 py-1.5 text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-cyan)]"
          />
        </div>

        {/* Model */}
        <div className="mb-3">
          <label className="block text-[10px] font-mono text-[var(--text-ghost)] uppercase mb-1">
            Model
          </label>
          <select
            value={model}
            onChange={(e) => setModel(e.target.value as typeof model)}
            className="w-full bg-[var(--bg-void)] border border-[var(--border-subtle)] rounded-[3px] px-3 py-1.5 text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-cyan)]"
          >
            <option value="opus">Opus (most capable)</option>
            <option value="sonnet">Sonnet (balanced)</option>
            <option value="haiku">Haiku (fastest)</option>
          </select>
        </div>

        {/* System prompt */}
        <div className="mb-4">
          <label className="block text-[10px] font-mono text-[var(--text-ghost)] uppercase mb-1">
            System Prompt (optional)
          </label>
          <textarea
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            rows={3}
            className="w-full bg-[var(--bg-void)] border border-[var(--border-subtle)] rounded-[3px] px-3 py-2 text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-cyan)] resize-none"
            placeholder="Override global system prompt…"
          />
        </div>

        {error && (
          <p className="text-xs font-mono text-[var(--accent-red,#ef4444)] mb-3">{error}</p>
        )}

        <div className="flex gap-2 justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-mono text-[var(--text-secondary)] border border-[var(--border-subtle)] rounded-[3px] hover:border-[var(--accent-cyan)] transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleStart}
            disabled={loading || !name.trim()}
            className="px-4 py-1.5 text-xs font-mono bg-[var(--accent-cyan)] text-black rounded-[3px] hover:brightness-110 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {loading ? 'Starting…' : 'Start Agent'}
          </button>
        </div>
      </div>
    </div>
  )
}
