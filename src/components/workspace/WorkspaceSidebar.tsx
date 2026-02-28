import { useState } from 'react'
import { Plus, Settings, Layers } from 'lucide-react'
import { useUiStore } from '../../stores/uiStore'
import { useWorkspaceStore } from '../../stores/workspaceStore'
import { IconButton } from '../shared/IconButton'

export function WorkspaceSidebar() {
  const sidebarExpanded = useUiStore((s) => s.sidebarExpanded)
  const setSidebarExpanded = useUiStore((s) => s.setSidebarExpanded)
  const workspaces = useWorkspaceStore((s) => s.workspaces)
  const activeWorkspaceId = useWorkspaceStore((s) => s.activeWorkspaceId)
  const setActiveWorkspaceId = useWorkspaceStore((s) => s.setActiveWorkspaceId)
  const [hovered, setHovered] = useState(false)

  const expanded = sidebarExpanded || hovered

  return (
    <nav
      className={`flex h-full flex-col border-r border-border-default bg-bg-deep transition-all duration-[var(--duration-base)] ease-[var(--ease-out-expo)] ${
        expanded ? 'w-60' : 'w-12'
      }`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      aria-label="Workspace sidebar"
    >
      <div className="flex flex-1 flex-col gap-1 p-1.5">
        {workspaces.map((ws) => {
          const isActive = ws.id === activeWorkspaceId
          return (
            <button
              key={ws.id}
              onClick={() => setActiveWorkspaceId(ws.id)}
              className={`flex h-9 cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] px-2 transition-all duration-[var(--duration-fast)] ${
                isActive
                  ? 'border-l-2 border-l-accent-cyan bg-accent-cyan/5 text-accent-cyan'
                  : 'border-l-2 border-l-transparent text-text-secondary hover:bg-bg-hover hover:text-text-primary'
              }`}
              aria-label={ws.name}
              title={ws.name}
            >
              <Layers size={16} className="flex-shrink-0" />
              {expanded && (
                <span className="truncate font-mono text-[length:var(--font-size-xs)]">
                  {ws.name}
                </span>
              )}
            </button>
          )
        })}
      </div>

      <div className="flex flex-col gap-1 border-t border-border-default p-1.5">
        <IconButton
          icon={<Plus size={16} />}
          label="New workspace"
          size="sm"
          onClick={() => setSidebarExpanded(!sidebarExpanded)}
        />
        <IconButton icon={<Settings size={16} />} label="Settings" size="sm" />
      </div>
    </nav>
  )
}
