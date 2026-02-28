import { useMemo } from 'react'
import { Plus, X } from 'lucide-react'
import { Badge } from '../shared/Badge'
import { useAgentStore } from '../../stores/agentStore'
import { useWorkspaceStore } from '../../stores/workspaceStore'
import type { AgentStatus } from '../../types/agent'

const statusToBadgeVariant: Record<AgentStatus, 'running' | 'done' | 'error' | 'paused' | 'idle'> =
  {
    running: 'running',
    idle: 'idle',
    paused: 'paused',
    error: 'error',
  }

export function AgentTabBar() {
  const activeWorkspaceId = useWorkspaceStore((s) => s.activeWorkspaceId)
  const agentsMap = useAgentStore((s) => s.agents)
  const agents = useMemo(
    () => (activeWorkspaceId ? (agentsMap[activeWorkspaceId] ?? []) : []),
    [agentsMap, activeWorkspaceId],
  )
  const activeAgentId = useAgentStore((s) => s.activeAgentId)
  const setActiveAgentId = useAgentStore((s) => s.setActiveAgentId)

  return (
    <div className="flex items-center gap-1" role="tablist" aria-label="Agent tabs">
      {agents.map((agent) => {
        const isActive = agent.id === activeAgentId
        return (
          <div
            key={agent.id}
            role="tab"
            aria-selected={isActive}
            tabIndex={isActive ? 0 : -1}
            onClick={() => setActiveAgentId(agent.id)}
            className={`flex cursor-pointer items-center gap-1.5 border-b-2 px-2 py-1 transition-all duration-[var(--duration-fast)] ${
              isActive
                ? 'border-accent-cyan bg-accent-cyan/5'
                : 'border-transparent hover:border-text-muted/30 hover:bg-bg-hover'
            }`}
          >
            <span className="font-mono text-[length:var(--font-size-xs)] text-text-secondary">
              {agent.name}
            </span>
            <Badge variant={statusToBadgeVariant[agent.status]} />
            <button
              onClick={(e) => {
                e.stopPropagation()
              }}
              aria-label={`Close ${agent.name}`}
              className="ml-1 cursor-pointer rounded-[var(--radius-sm)] p-0.5 text-text-muted transition-colors hover:bg-bg-hover hover:text-text-primary"
            >
              <X size={10} />
            </button>
          </div>
        )
      })}
      <button
        aria-label="New agent"
        className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] text-text-muted transition-colors hover:bg-bg-hover hover:text-text-primary"
      >
        <Plus size={12} />
      </button>
    </div>
  )
}
