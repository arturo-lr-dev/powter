import { useState } from 'react'
import { useAgentStore } from '../../stores/agentStore'
import { NewAgentDialog } from './NewAgentDialog'
import type { AgentStatus } from '../../types/agent'

interface AgentTabBarProps {
  workspaceId: string
  sessionId: string
  workingDirectory: string
}

const STATUS_ICON: Record<AgentStatus, { icon: string; color: string; pulse?: boolean }> = {
  idle: { icon: '○', color: 'text-[var(--text-ghost)]' },
  running: { icon: '●', color: 'text-[var(--accent-green,#22c55e)]', pulse: true },
  waiting_permission: { icon: '◉', color: 'text-[var(--accent-amber,#f59e0b)]', pulse: true },
  complete: { icon: '✓', color: 'text-[var(--accent-cyan)]' },
  error: { icon: '✗', color: 'text-[var(--accent-red,#ef4444)]' },
  paused: { icon: '⏸', color: 'text-[var(--accent-blue,#3b82f6)]' },
}

export function AgentTabBar({ workspaceId, sessionId, workingDirectory }: AgentTabBarProps) {
  const { agentsByWorkspace, activeAgentId, setActiveAgent, terminate } = useAgentStore()
  const [showNewDialog, setShowNewDialog] = useState(false)

  const agents = agentsByWorkspace(workspaceId)

  const handleClose = async (agentId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    const agent = agents.find((a) => a.id === agentId)
    if (
      agent &&
      (agent.status === 'running' || agent.status === 'waiting_permission') &&
      !confirm(`Agent "${agent.name}" is still running. Terminate?`)
    ) {
      return
    }
    await terminate(agentId).catch(console.error)
  }

  return (
    <div className="flex items-center gap-0 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-x-auto">
      {agents.map((agent) => {
        const si = STATUS_ICON[agent.status]
        const isActive = agent.id === activeAgentId
        return (
          <button
            key={agent.id}
            onClick={() => setActiveAgent(agent.id)}
            className={[
              'flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono whitespace-nowrap border-r border-[var(--border-subtle)] transition-colors shrink-0',
              isActive
                ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)]',
            ].join(' ')}
          >
            <span className={`text-[10px] ${si.color}${si.pulse ? ' animate-pulse' : ''}`}>
              {si.icon}
            </span>
            <span className="truncate max-w-[120px]">{agent.name}</span>
            <button
              onClick={(e) => handleClose(agent.id, e)}
              className="text-[10px] text-[var(--text-ghost)] hover:text-[var(--text-primary)] ml-0.5"
              aria-label={`Close ${agent.name}`}
            >
              ✕
            </button>
          </button>
        )
      })}

      {/* New agent button */}
      <button
        onClick={() => setShowNewDialog(true)}
        aria-label="New agent"
        className="px-3 py-1.5 text-xs font-mono text-[var(--text-ghost)] hover:text-[var(--accent-cyan)] transition-colors shrink-0"
      >
        + New
      </button>

      {showNewDialog && (
        <NewAgentDialog
          workspaceId={workspaceId}
          sessionId={sessionId}
          workingDirectory={workingDirectory}
          onClose={() => setShowNewDialog(false)}
        />
      )}
    </div>
  )
}
