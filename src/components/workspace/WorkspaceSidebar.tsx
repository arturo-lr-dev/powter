import { useState } from 'react'
import { Plus, Settings, FolderOpen, Folder, ChevronRight, ChevronDown } from 'lucide-react'
import { useUiStore } from '../../stores/uiStore'
import { useWorkspaceStore } from '../../stores/workspaceStore'
import { IconButton } from '../shared/IconButton'

interface WorkspaceItemProps {
  name: string
  isActive: boolean
  isExpanded: boolean
  hasRunningAgent: boolean
  hasError: boolean
  hasUnread: boolean
  expanded: boolean
  onClick: () => void
  onToggleExpand: () => void
}

function WorkspaceItem({
  name,
  isActive,
  isExpanded,
  hasRunningAgent,
  hasError,
  hasUnread,
  expanded,
  onClick,
  onToggleExpand,
}: WorkspaceItemProps) {
  const FolderIcon = isExpanded ? FolderOpen : Folder
  const ChevronIcon = isExpanded ? ChevronDown : ChevronRight

  // Status dot color
  const statusDot = hasError
    ? 'bg-glow-error'
    : hasRunningAgent
      ? 'bg-glow-success glow-pulse'
      : hasUnread
        ? 'bg-accent-cyan'
        : null

  return (
    <button
      onClick={onClick}
      className={`group flex w-full cursor-pointer items-center gap-0 rounded-[var(--radius-md)] px-1.5 py-1 transition-all duration-[var(--duration-fast)] ease-[var(--ease-out-expo)] ${
        isActive
          ? 'bg-accent-cyan/8 text-text-primary'
          : 'text-text-secondary hover:bg-bg-hover hover:text-text-primary'
      }`}
      aria-label={name}
      title={expanded ? undefined : name}
    >
      {/* Chevron */}
      <span
        onClick={(e) => {
          e.stopPropagation()
          onToggleExpand()
        }}
        className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-[var(--radius-sm)] transition-colors duration-[var(--duration-fast)] ${
          isActive
            ? 'text-text-muted hover:text-text-secondary'
            : 'text-text-muted/50 hover:text-text-muted'
        }`}
        role="button"
        tabIndex={-1}
        aria-label={isExpanded ? 'Collapse' : 'Expand'}
      >
        <ChevronIcon size={12} strokeWidth={2} />
      </span>

      {/* Folder icon — accent colored like Warp */}
      <span
        className={`mr-1.5 flex h-5 w-5 flex-shrink-0 items-center justify-center ${
          isActive ? 'text-accent-cyan' : 'text-accent-blue'
        }`}
      >
        <FolderIcon size={15} strokeWidth={1.8} />
      </span>

      {/* Name */}
      {expanded && (
        <span className="flex-1 truncate text-left font-mono text-[length:var(--font-size-sm)] leading-5 tracking-[0.01em]">
          {name}
        </span>
      )}

      {/* Status dot */}
      {statusDot && expanded && (
        <span className={`ml-auto h-1.5 w-1.5 flex-shrink-0 rounded-full ${statusDot}`} />
      )}
    </button>
  )
}

export function WorkspaceSidebar() {
  const sidebarExpanded = useUiStore((s) => s.sidebarExpanded)
  const setSidebarExpanded = useUiStore((s) => s.setSidebarExpanded)
  const workspaces = useWorkspaceStore((s) => s.workspaces)
  const activeWorkspaceId = useWorkspaceStore((s) => s.activeWorkspaceId)
  const setActiveWorkspaceId = useWorkspaceStore((s) => s.setActiveWorkspaceId)
  const [hovered, setHovered] = useState(false)
  const [expandedWorkspaces, setExpandedWorkspaces] = useState<Set<string>>(new Set())

  const expanded = sidebarExpanded || hovered

  const toggleWorkspaceExpand = (id: string) => {
    setExpandedWorkspaces((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  return (
    <nav
      className={`flex h-full flex-col border-r border-border-default bg-bg-deep transition-all duration-[var(--duration-base)] ease-[var(--ease-out-expo)] ${
        expanded ? 'w-56' : 'w-12'
      }`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      aria-label="Workspace sidebar"
    >
      {/* Header */}
      {expanded && (
        <div className="flex h-10 flex-shrink-0 items-center px-3">
          <span className="font-mono text-[length:var(--font-size-xs)] font-medium uppercase tracking-[0.08em] text-text-muted">
            Workspaces
          </span>
        </div>
      )}

      {/* Workspace list */}
      <div className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-1.5 py-1">
        {workspaces.length === 0 && expanded && (
          <div className="px-2 py-6 text-center font-mono text-[length:var(--font-size-xs)] text-text-muted">
            No workspaces yet
          </div>
        )}
        {workspaces.map((ws) => (
          <WorkspaceItem
            key={ws.id}
            name={ws.name}
            isActive={ws.id === activeWorkspaceId}
            isExpanded={expandedWorkspaces.has(ws.id)}
            hasRunningAgent={false}
            hasError={false}
            hasUnread={false}
            expanded={expanded}
            onClick={() => setActiveWorkspaceId(ws.id)}
            onToggleExpand={() => toggleWorkspaceExpand(ws.id)}
          />
        ))}
      </div>

      {/* Bottom actions */}
      <div className="flex flex-shrink-0 items-center gap-1 border-t border-border-default p-1.5">
        <IconButton
          icon={<Plus size={15} />}
          label="New workspace"
          size="sm"
          onClick={() => setSidebarExpanded(!sidebarExpanded)}
        />
        {expanded && (
          <span className="flex-1 font-mono text-[length:var(--font-size-xs)] text-text-muted">
            New
          </span>
        )}
        <IconButton icon={<Settings size={15} />} label="Settings" size="sm" className="ml-auto" />
      </div>
    </nav>
  )
}
