import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { getSessionBlocks, searchBlocks } from '../lib/tauri'
import { onEvent, TauriEvents, type AgentMessagePayload } from '../lib/events'
import { useBlockStore } from '../stores/blockStore'
import type { Block } from '../types/block'

/** Fetch and stream blocks for a session. */
export function useBlocks(sessionId: string | null) {
  const { setBlocks, appendBlock } = useBlockStore()

  const query = useQuery({
    queryKey: ['blocks', sessionId],
    queryFn: async () => {
      if (!sessionId) return []
      const page = await getSessionBlocks(sessionId)
      setBlocks(sessionId, page.blocks)
      return page.blocks
    },
    enabled: !!sessionId,
  })

  // Subscribe to live block events from the agent
  useEffect(() => {
    if (!sessionId) return
    let unlisten: (() => void) | undefined

    onEvent<AgentMessagePayload>(TauriEvents.AGENT_MESSAGE, (payload) => {
      if (payload.sessionId !== sessionId) return
      const block: Block = {
        id: crypto.randomUUID(),
        sessionId,
        blockType: (payload.blockType as Block['blockType']) ?? 'response',
        content: JSON.stringify(payload.content),
        metadata: null,
        createdAt: payload.timestampMs,
        sortOrder: Date.now(),
        isPinned: false,
        isCollapsed: false,
      }
      appendBlock(block)
    }).then((fn) => {
      unlisten = fn
    })

    return () => {
      unlisten?.()
    }
  }, [sessionId, appendBlock])

  return query
}

/** Search blocks within a session. */
export function useBlockSearch(sessionId: string | null, query: string) {
  return useQuery({
    queryKey: ['block-search', sessionId, query],
    queryFn: () => {
      if (!sessionId || !query.trim()) return []
      return searchBlocks(sessionId, query)
    },
    enabled: !!sessionId && query.trim().length > 0,
  })
}
