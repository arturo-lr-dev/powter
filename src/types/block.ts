export type BlockType = 'command' | 'code' | 'text' | 'error' | 'tool'
export type BlockStatus = 'pending' | 'running' | 'done' | 'error'

export interface Block {
  id: string
  sessionId: string
  blockType: BlockType
  content: string
  metadata: string | null
  createdAt: number
  sortOrder: number
  isPinned: boolean
  isCollapsed: boolean
}

export interface BlockPage {
  blocks: Block[]
  nextCursor: string | null
}
