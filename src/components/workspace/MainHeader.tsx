import { GitBranch } from 'lucide-react'
import { useWorkspaceStore } from '../../stores/workspaceStore'
import { AgentTabBar } from './AgentTabBar'

export function MainHeader() {
  const workspaces = useWorkspaceStore((s) => s.workspaces)
  const activeWorkspaceId = useWorkspaceStore((s) => s.activeWorkspaceId)
  const activeWorkspace = workspaces.find((w) => w.id === activeWorkspaceId)

  return (
    <header className="flex h-10 flex-shrink-0 items-center gap-3 border-b border-border-default px-3">
      <span className="font-mono text-[length:var(--font-size-sm)] font-semibold text-text-primary">
        {activeWorkspace?.name ?? 'POWTER'}
      </span>

      <span className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] bg-bg-deep px-1.5 py-0.5 font-mono text-[length:var(--font-size-xs)] text-text-muted">
        <GitBranch size={10} />
        main
      </span>

      <div className="ml-auto">
        <AgentTabBar />
      </div>
    </header>
  )
}
