import { Bot, Bell, Cog } from 'lucide-react'
import { useUiStore } from '../../stores/uiStore'
import { Tabs } from '../shared/Tabs'
import { EmptyState } from '../shared/EmptyState'
import { ScrollArea } from '../shared/ScrollArea'
import { ResizablePanel } from '../shared/ResizablePanel'

const tabs = [
  { id: 'agents' as const, label: 'Agents' },
  { id: 'notifications' as const, label: 'Notifications' },
  { id: 'config' as const, label: 'Config' },
]

const panelIcons = {
  agents: <Bot />,
  notifications: <Bell />,
  config: <Cog />,
}

const panelDescriptions = {
  agents: 'No agents running. Start one from the prompt.',
  notifications: 'No notifications yet.',
  config: 'Workspace configuration will appear here.',
}

export function RightPanel() {
  const open = useUiStore((s) => s.rightPanelOpen)
  const activeTab = useUiStore((s) => s.rightPanelTab)
  const setTab = useUiStore((s) => s.setRightPanelTab)
  const setPanelSizes = useUiStore((s) => s.setPanelSizes)
  const panelSize = useUiStore((s) => s.panelSizes.right)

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
        <ScrollArea className="flex-1 p-3">
          <EmptyState
            icon={panelIcons[activeTab]}
            title={`No ${activeTab}`}
            description={panelDescriptions[activeTab]}
          />
        </ScrollArea>
      </div>
    </ResizablePanel>
  )
}
