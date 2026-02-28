import { useAgentStore } from '../../stores/agentStore'
import { respondPermission } from '../../lib/tauri'
import type { Agent, AgentStatus } from '../../types/agent'

interface AgentDashboardProps {
  workspaceId: string
}

const STATUS_DISPLAY: Record<
  AgentStatus,
  { label: string; color: string; pulse?: boolean }
> = {
  idle: { label: 'IDLE', color: 'text-[var(--text-ghost)]' },
  running: { label: 'RUNNING', color: 'text-[var(--accent-green,#22c55e)]', pulse: true },
  waiting_permission: { label: 'WAITING', color: 'text-[var(--accent-amber,#f59e0b)]', pulse: true },
  complete: { label: 'DONE', color: 'text-[var(--accent-cyan)]' },
  error: { label: 'ERROR', color: 'text-[var(--accent-red,#ef4444)]' },
  paused: { label: 'PAUSED', color: 'text-[var(--accent-blue,#3b82f6)]' },
}

function TokenBar({ input, output, max }: { input: number; output: number; max: number }) {
  const total = input + output
  const pct = max > 0 ? Math.min((total / max) * 100, 100) : 0
  const color = pct >= 90 ? 'bg-[var(--accent-red,#ef4444)]' : pct >= 75 ? 'bg-[var(--accent-amber,#f59e0b)]' : 'bg-[var(--accent-cyan)]'

  return (
    <div className="mt-1">
      <div className="flex justify-between mb-0.5">
        <span className="text-[10px] font-mono text-[var(--text-ghost)]">
          {(total / 1000).toFixed(1)}K{max ? ` / ${(max / 1000).toFixed(0)}K` : ''}
        </span>
        {pct > 0 && (
          <span className={`text-[10px] font-mono ${pct >= 90 ? 'text-[var(--accent-red,#ef4444)]' : 'text-[var(--text-ghost)]'}`}>
            {pct.toFixed(0)}%
          </span>
        )}
      </div>
      {max > 0 && (
        <div className="h-1 bg-[var(--bg-void)] rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${color}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      )}
    </div>
  )
}

function AgentCard({ agent }: { agent: Agent }) {
  const { pause, resume, terminate, setActiveAgent } = useAgentStore()
  const display = STATUS_DISPLAY[agent.status]
  const maxBudget = agent.config.maxTokenBudget ?? 0

  return (
    <div className="p-3 border border-[var(--border-subtle)] rounded-[3px] hover:border-[var(--accent-cyan)]/30 transition-colors">
      <div className="flex items-center justify-between mb-1">
        <button
          onClick={() => setActiveAgent(agent.id)}
          className="text-xs font-mono text-[var(--text-primary)] hover:text-[var(--accent-cyan)] transition-colors truncate"
        >
          {agent.name}
        </button>
        <span className={`text-[10px] font-mono uppercase shrink-0 ml-2 ${display.color}${display.pulse ? ' animate-pulse' : ''}`}>
          {display.label}
        </span>
      </div>

      {agent.currentAction && (
        <p className="text-[10px] font-mono text-[var(--text-ghost)] truncate mb-1">
          {agent.currentAction}
        </p>
      )}

      <div className="flex items-center gap-1 mb-1">
        <span className="text-[10px] font-mono text-[var(--text-ghost)] uppercase">{agent.model}</span>
      </div>

      <TokenBar
        input={agent.tokenUsage.input}
        output={agent.tokenUsage.output}
        max={maxBudget}
      />

      {/* Quick actions */}
      <div className="flex gap-1 mt-2">
        <button
          onClick={() => setActiveAgent(agent.id)}
          className="flex-1 py-0.5 text-[10px] font-mono text-[var(--text-ghost)] border border-[var(--border-subtle)] rounded-[3px] hover:text-[var(--accent-cyan)] hover:border-[var(--accent-cyan)] transition-colors"
        >
          View
        </button>
        {agent.status === 'running' ? (
          <button
            onClick={() => pause(agent.id)}
            className="flex-1 py-0.5 text-[10px] font-mono text-[var(--text-ghost)] border border-[var(--border-subtle)] rounded-[3px] hover:border-[var(--accent-amber,#f59e0b)] transition-colors"
          >
            Pause
          </button>
        ) : agent.status === 'paused' ? (
          <button
            onClick={() => resume(agent.id)}
            className="flex-1 py-0.5 text-[10px] font-mono text-[var(--text-ghost)] border border-[var(--border-subtle)] rounded-[3px] hover:border-[var(--accent-cyan)] transition-colors"
          >
            Resume
          </button>
        ) : null}
        <button
          onClick={() => terminate(agent.id)}
          className="px-2 py-0.5 text-[10px] font-mono text-[var(--text-ghost)] border border-[var(--border-subtle)] rounded-[3px] hover:border-[var(--accent-red,#ef4444)] hover:text-[var(--accent-red,#ef4444)] transition-colors"
        >
          ✕
        </button>
      </div>
    </div>
  )
}

export function AgentDashboard({ workspaceId }: AgentDashboardProps) {
  const { agentsByWorkspace, pendingPermissions } = useAgentStore()
  const agents = agentsByWorkspace(workspaceId)
  const runningCount = agents.filter(
    (a) => a.status === 'running' || a.status === 'waiting_permission',
  ).length
  const pendingCount = pendingPermissions.filter((p) =>
    agents.some((a) => a.id === p.agentId),
  ).length

  const handleApproveAll = async () => {
    for (const p of pendingPermissions) {
      await respondPermission(p.agentId, p.requestId, true)
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-[var(--text-primary)]">AGENTS</span>
          {runningCount > 0 && (
            <span className="text-[10px] font-mono text-[var(--accent-green,#22c55e)] animate-pulse">
              {runningCount} running
            </span>
          )}
        </div>
      </div>

      {/* Batch actions */}
      {pendingCount > 0 && (
        <div className="px-3 py-2 bg-[var(--accent-amber,#f59e0b)]/10 border-b border-[var(--border-subtle)] flex items-center justify-between">
          <span className="text-[10px] font-mono text-[var(--accent-amber,#f59e0b)]">
            {pendingCount} permission{pendingCount > 1 ? 's' : ''} pending
          </span>
          <button
            onClick={handleApproveAll}
            className="text-[10px] font-mono text-black bg-[var(--accent-amber,#f59e0b)] px-2 py-0.5 rounded-[3px] hover:brightness-110"
          >
            Approve all
          </button>
        </div>
      )}

      {/* Agent list */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {agents.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-[var(--text-ghost)]">
            <span className="text-2xl mb-2">◌</span>
            <p className="text-xs font-mono">No active agents</p>
          </div>
        ) : (
          agents.map((agent) => <AgentCard key={agent.id} agent={agent} />)
        )}
      </div>
    </div>
  )
}
