import { create } from 'zustand'
import type { Block } from '../types/block'
import { collapseBlock as apiCollapseBlock, pinBlock as apiPinBlock } from '../lib/tauri'

interface BlockState {
  /** Blocks indexed by session ID. */
  blocksBySession: Record<string, Block[]>
  /** Currently focused block ID for keyboard navigation. */
  focusedBlockId: string | null

  setBlocks: (sessionId: string, blocks: Block[]) => void
  appendBlock: (block: Block) => void
  updateBlock: (id: string, updates: Partial<Block>) => void
  togglePin: (blockId: string) => void
  toggleCollapse: (blockId: string) => void
  collapseAll: (sessionId: string) => void
  expandAll: (sessionId: string) => void
  setFocusedBlock: (id: string | null) => void
  getBlocksForSession: (sessionId: string) => Block[]
  getPinnedBlocks: (sessionId: string) => Block[]
}

export const useBlockStore = create<BlockState>((set, get) => ({
  blocksBySession: {},
  focusedBlockId: null,

  setBlocks: (sessionId, blocks) =>
    set((s) => ({
      blocksBySession: { ...s.blocksBySession, [sessionId]: blocks },
    })),

  appendBlock: (block) =>
    set((s) => {
      const current = s.blocksBySession[block.sessionId] ?? []
      return {
        blocksBySession: {
          ...s.blocksBySession,
          [block.sessionId]: [...current, block],
        },
      }
    }),

  updateBlock: (id, updates) =>
    set((s) => {
      const updated: Record<string, Block[]> = {}
      for (const [sid, blocks] of Object.entries(s.blocksBySession)) {
        updated[sid] = blocks.map((b) => (b.id === id ? { ...b, ...updates } : b))
      }
      return { blocksBySession: updated }
    }),

  togglePin: (blockId) => {
    const blocks = Object.values(get().blocksBySession).flat()
    const block = blocks.find((b) => b.id === blockId)
    if (!block) return
    const newPinned = !block.isPinned
    get().updateBlock(blockId, { isPinned: newPinned })
    apiPinBlock(blockId, newPinned).catch(console.error)
  },

  toggleCollapse: (blockId) => {
    const blocks = Object.values(get().blocksBySession).flat()
    const block = blocks.find((b) => b.id === blockId)
    if (!block) return
    const newCollapsed = !block.isCollapsed
    get().updateBlock(blockId, { isCollapsed: newCollapsed })
    apiCollapseBlock(blockId, newCollapsed).catch(console.error)
  },

  collapseAll: (sessionId) =>
    set((s) => ({
      blocksBySession: {
        ...s.blocksBySession,
        [sessionId]: (s.blocksBySession[sessionId] ?? []).map((b) => ({
          ...b,
          isCollapsed: true,
        })),
      },
    })),

  expandAll: (sessionId) =>
    set((s) => ({
      blocksBySession: {
        ...s.blocksBySession,
        [sessionId]: (s.blocksBySession[sessionId] ?? []).map((b) => ({
          ...b,
          isCollapsed: false,
        })),
      },
    })),

  setFocusedBlock: (id) => set({ focusedBlockId: id }),

  getBlocksForSession: (sessionId) => get().blocksBySession[sessionId] ?? [],

  getPinnedBlocks: (sessionId) =>
    (get().blocksBySession[sessionId] ?? []).filter((b) => b.isPinned),
}))
