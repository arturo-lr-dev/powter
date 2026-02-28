export type AgentStatus = 'idle' | 'running' | 'paused' | 'error'

export interface Agent {
  id: string
  workspaceId: string
  status: AgentStatus
  model: string
  createdAt: string
}
