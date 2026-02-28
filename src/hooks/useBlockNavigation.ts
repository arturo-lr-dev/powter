import { useCallback, useEffect } from 'react'
import { useBlockStore } from '../stores/blockStore'

/**
 * Keyboard navigation between blocks within a session.
 *
 * Binds Cmd+Up/Down, Home, End to move the focused block cursor.
 */
export function useBlockNavigation(sessionId: string | null) {
  const { blocksBySession, focusedBlockId, setFocusedBlock } = useBlockStore()

  const blocks = sessionId ? (blocksBySession[sessionId] ?? []) : []

  const focusPrevious = useCallback(() => {
    if (!blocks.length) return
    const idx = blocks.findIndex((b) => b.id === focusedBlockId)
    if (idx <= 0) return
    setFocusedBlock(blocks[idx - 1].id)
  }, [blocks, focusedBlockId, setFocusedBlock])

  const focusNext = useCallback(() => {
    if (!blocks.length) return
    const idx = blocks.findIndex((b) => b.id === focusedBlockId)
    if (idx === blocks.length - 1) return
    setFocusedBlock(blocks[idx + 1].id)
  }, [blocks, focusedBlockId, setFocusedBlock])

  const focusFirst = useCallback(() => {
    if (blocks.length) setFocusedBlock(blocks[0].id)
  }, [blocks, setFocusedBlock])

  const focusLast = useCallback(() => {
    if (blocks.length) setFocusedBlock(blocks[blocks.length - 1].id)
  }, [blocks, setFocusedBlock])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const meta = e.metaKey || e.ctrlKey
      if (meta && e.key === 'ArrowUp') {
        e.preventDefault()
        focusPrevious()
      } else if (meta && e.key === 'ArrowDown') {
        e.preventDefault()
        focusNext()
      } else if (e.key === 'Home' && meta) {
        e.preventDefault()
        focusFirst()
      } else if (e.key === 'End' && meta) {
        e.preventDefault()
        focusLast()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [focusPrevious, focusNext, focusFirst, focusLast])

  return { focusedBlockId, focusPrevious, focusNext, focusFirst, focusLast }
}
