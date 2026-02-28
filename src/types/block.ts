export type BlockType = 'command' | 'code' | 'text' | 'error' | 'tool'

export type BlockStatus = 'pending' | 'running' | 'done' | 'error'

export interface Block {
  id: string
  sessionId: string
  type: BlockType
  status: BlockStatus
  content: string
  createdAt: string
}
