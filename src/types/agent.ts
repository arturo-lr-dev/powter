export type AgentStatus =
  | 'idle'
  | 'running'
  | 'waiting_permission'
  | 'complete'
  | 'error'
  | 'paused'

export interface McpServerConfig {
  name: string
  command: string
  args?: string[]
  env?: Record<string, string>
}

export interface PermissionRule {
  workspaceId: string
  toolName: string
  pattern?: string
  action: 'allow' | 'deny'
}

export interface AgentConfig {
  model: string
  systemPrompt: string | null
  mcpServers: McpServerConfig[]
  allowedTools: string[] | null
  maxTokenBudget: number | null
  autoApproveRules: PermissionRule[]
}

export interface Agent {
  id: string
  workspaceId: string
  sessionId: string
  name: string
  model: string
  status: AgentStatus
  currentAction: string | null
  startedAt: number
  tokenUsage: { input: number; output: number }
  config: AgentConfig
  pid?: number
}

export interface PendingPermission {
  requestId: string
  agentId: string
  toolName: string
  description: string
  createdAtMs: number
}
