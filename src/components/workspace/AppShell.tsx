import { useUiStore } from '../../stores/uiStore'
import { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts'
import { WorkspaceSidebar } from './WorkspaceSidebar'
import { MainPanel } from './MainPanel'
import { RightPanel } from './RightPanel'
import { CommandPalette } from '../shared/CommandPalette'

export function AppShell() {
  const reduceEffects = useUiStore((s) => s.reduceEffects)

  useKeyboardShortcuts()

  return (
    <div
      className={`flex h-screen w-screen overflow-hidden bg-bg-void ${
        reduceEffects ? '' : 'noise-overlay bg-radial-glow'
      }`}
    >
      <WorkspaceSidebar />
      <MainPanel />
      <RightPanel />
      <CommandPalette />
    </div>
  )
}
