import { useAgentStore } from '../../stores/agentStore'
import { respondPermission } from '../../lib/tauri'

export function BatchPermissions() {
  const { pendingPermissions, removePendingPermission } = useAgentStore()

  if (!pendingPermissions.length) return null

  const handleApproveAll = async () => {
    for (const p of pendingPermissions) {
      await respondPermission(p.agentId, p.requestId, true).catch(console.error)
      removePendingPermission(p.requestId)
    }
  }

  const handleApprove = async (requestId: string, agentId: string) => {
    await respondPermission(agentId, requestId, true).catch(console.error)
    removePendingPermission(requestId)
  }

  const handleDeny = async (requestId: string, agentId: string) => {
    await respondPermission(agentId, requestId, false).catch(console.error)
    removePendingPermission(requestId)
  }

  return (
    <div className="border-b border-[var(--accent-amber,#f59e0b)]/40 bg-[var(--accent-amber,#f59e0b)]/5 px-3 py-2">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] font-mono uppercase text-[var(--accent-amber,#f59e0b)]">
          {pendingPermissions.length} permission{pendingPermissions.length > 1 ? 's' : ''} pending
        </span>
        <button
          onClick={handleApproveAll}
          className="text-[10px] font-mono bg-[var(--accent-amber,#f59e0b)] text-black px-2 py-0.5 rounded-[3px] hover:brightness-110"
        >
          Approve all
        </button>
      </div>
      <div className="space-y-1.5">
        {pendingPermissions.map((p) => (
          <div
            key={p.requestId}
            className="flex items-center gap-2 bg-[var(--bg-surface)] rounded-[3px] px-2 py-1.5 border border-[var(--border-subtle)]"
          >
            <span className="text-[10px] font-mono text-[var(--accent-amber,#f59e0b)] uppercase">
              {p.toolName}
            </span>
            <span className="text-[10px] font-mono text-[var(--text-secondary)] flex-1 truncate">
              {p.description}
            </span>
            <button
              onClick={() => handleApprove(p.requestId, p.agentId)}
              className="text-[10px] font-mono text-[var(--accent-cyan)] hover:underline"
            >
              Approve
            </button>
            <button
              onClick={() => handleDeny(p.requestId, p.agentId)}
              className="text-[10px] font-mono text-[var(--accent-red,#ef4444)] hover:underline"
            >
              Deny
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
