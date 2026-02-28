import { useHotkeys } from 'react-hotkeys-hook'
import { useUiStore } from '../stores/uiStore'

export function useKeyboardShortcuts() {
  const toggleCommandPalette = useUiStore((s) => s.toggleCommandPalette)
  const toggleRightPanel = useUiStore((s) => s.toggleRightPanel)
  const toggleSidebar = useUiStore((s) => s.toggleSidebar)

  useHotkeys(
    'mod+k',
    (e) => {
      e.preventDefault()
      toggleCommandPalette()
    },
    { enableOnFormTags: true },
  )

  useHotkeys('mod+shift+a', (e) => {
    e.preventDefault()
    toggleRightPanel()
  })

  useHotkeys('mod+b', (e) => {
    e.preventDefault()
    toggleSidebar()
  })
}
