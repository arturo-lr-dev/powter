import { useUiStore } from '../../stores/uiStore'
import { useWorkspaceStore } from '../../stores/workspaceStore'
import { Tabs } from '../shared/Tabs'
import { ResizablePanel } from '../shared/ResizablePanel'
import { AgentDashboard } from '../agents/AgentDashboard'
import { NotificationCenter } from '../notifications/NotificationCenter'

const tabs = [
  { id: 'agents' as const, label: 'Agents' },
  { id: 'notifications' as const, label: 'Notifications' },
  { id: 'config' as const, label: 'Config' },
]

export function RightPanel() {
  const open = useUiStore((s) => s.rightPanelOpen)
  const activeTab = useUiStore((s) => s.rightPanelTab)
  const setTab = useUiStore((s) => s.setRightPanelTab)
  const setPanelSizes = useUiStore((s) => s.setPanelSizes)
  const panelSize = useUiStore((s) => s.panelSizes.right)
  const activeWorkspace = useWorkspaceStore((s) => s.activeWorkspace)

  if (!open) return null

  return (
    <ResizablePanel
      side="right"
      defaultSize={panelSize}
      minSize={240}
      maxSize={480}
      onResize={(size) => setPanelSizes({ right: size })}
      className="border-l border-border-default bg-bg-deep"
    >
      <div className="flex h-full flex-col">
        <Tabs
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={(id) => setTab(id as typeof activeTab)}
        />
        <div className="flex-1 overflow-hidden">
          {activeTab === 'agents' && activeWorkspace ? (
            <AgentDashboard workspaceId={activeWorkspace.id} />
          ) : activeTab === 'notifications' ? (
            <NotificationCenter />
          ) : (
            <div className="p-3 text-xs font-mono text-[var(--text-ghost)]">
              Select a workspace to view configuration.
            </div>
          )}
        </div>
      </div>
    </ResizablePanel>
  )
}
