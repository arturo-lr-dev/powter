export type BlockType =
  | 'prompt'
  | 'response'
  | 'file_edit'
  | 'command'
  | 'tool_use'
  | 'error'
  | 'permission'

export interface PromptMetadata {
  rawInput: string
}

export interface ResponseMetadata {
  thinkingTokens?: number
  model: string
  isStreaming?: boolean
}

export interface FileEditMetadata {
  filePath: string
  editType: 'read' | 'write' | 'edit'
  beforeContent?: string
  afterContent?: string
}

export interface CommandMetadata {
  command: string
  exitCode?: number
  durationMs?: number
  ansiOutput?: string
}

export interface ToolUseMetadata {
  toolName: string
  toolInput: unknown
  toolOutput?: string
  durationMs?: number
  isError?: boolean
  toolUseId: string
}

export interface ErrorMetadata {
  errorType: string
  message: string
  stackTrace?: string
}

export interface PermissionMetadata {
  toolName: string
  description: string
  status: 'pending' | 'approved' | 'denied'
  requestId: string
}

export type BlockMetadata =
  | PromptMetadata
  | ResponseMetadata
  | FileEditMetadata
  | CommandMetadata
  | ToolUseMetadata
  | ErrorMetadata
  | PermissionMetadata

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
