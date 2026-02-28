export type NotificationPriority = 'critical' | 'high' | 'medium' | 'low'

export type NotificationCategory =
  | 'permission_required'
  | 'task_complete'
  | 'error'
  | 'progress_update'
  | 'informational'

export type NotificationAction =
  | { type: 'approve_permission'; requestId: string }
  | { type: 'jump_to_block'; blockId: string; sessionId: string }
  | { type: 'retry_command'; command: string }
  | { type: 'open_workspace'; workspaceId: string }

export interface AppNotification {
  id: string
  workspaceId: string | null
  sessionId: string | null
  agentName: string | null
  category: NotificationCategory
  priority: NotificationPriority
  title: string
  body: string | null
  isRead: boolean
  createdAt: number
  action: NotificationAction | null
  // Legacy fields from backend
  actionType?: string | null
  actionPayload?: string | null
}
