import { useState } from 'react'
import { useAgentStore } from '../../stores/agentStore'
import { useBlockStore } from '../../stores/blockStore'
import type { Agent } from '../../types/agent'

interface SplitViewProps {
  agents: Agent[]
  onSendMessage: (agentId: string, message: string) => void
}

function AgentPane({ agent, onSendMessage }: { agent: Agent; onSendMessage: (msg: string) => void }) {
  const [input, setInput] = useState('')
  const { getBlocksForSession } = useBlockStore()
  const blocks = getBlocksForSession(agent.sessionId)

  const handleSend = () => {
    if (!input.trim()) return
    onSendMessage(input)
    setInput('')
  }

  return (
    <div className="flex flex-col h-full border-r border-[var(--border-subtle)] last:border-r-0 min-w-[400px]">
      {/* Pane header */}
      <div className="flex items-center gap-2 px-3 py-1.5 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)]">
        <span className="text-xs font-mono text-[var(--text-primary)] truncate">{agent.name}</span>
        <span className="text-[10px] font-mono text-[var(--text-ghost)] uppercase ml-auto">
          {agent.model}
        </span>
      </div>

      {/* Block view */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {blocks.map((b) => (
          <div key={b.id} className="text-xs font-mono text-[var(--text-secondary)] bg-[var(--bg-surface)] rounded-[3px] p-2 border border-[var(--border-subtle)]">
            <span className="text-[10px] text-[var(--text-ghost)] uppercase mr-2">{b.blockType}</span>
            {b.content.slice(0, 200)}
            {b.content.length > 200 ? '…' : ''}
          </div>
        ))}
      </div>

      {/* Input */}
      <div className="p-2 border-t border-[var(--border-subtle)]">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
            placeholder="Send a message…"
            className="flex-1 bg-[var(--bg-void)] border border-[var(--border-subtle)] rounded-[3px] px-2 py-1 text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-cyan)]"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim()}
            className="px-3 py-1 text-xs font-mono bg-[var(--accent-cyan)] text-black rounded-[3px] hover:brightness-110 disabled:opacity-50"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  )
}

export function SplitView({ agents, onSendMessage }: SplitViewProps) {
  return (
    <div className="flex h-full overflow-x-auto">
      {agents.map((agent) => (
        <div key={agent.id} className="flex-1 min-w-0">
          <AgentPane
            agent={agent}
            onSendMessage={(msg) => onSendMessage(agent.id, msg)}
          />
        </div>
      ))}
    </div>
  )
}
