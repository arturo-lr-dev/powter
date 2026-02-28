export type SessionStatus = 'active' | 'completed' | 'error'

export interface Session {
  id: string
  workspaceId: string
  agentName: string | null
  model: string | null
  startedAt: number
  endedAt: number | null
  status: SessionStatus
  tokenUsageInput: number
  tokenUsageOutput: number
}
