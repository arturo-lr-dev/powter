export type NotificationCategory = 'permission' | 'error' | 'info' | 'completion'
export type NotificationPriority = 'critical' | 'high' | 'medium' | 'low'

export interface AppNotification {
  id: string
  workspaceId: string | null
  sessionId: string | null
  category: NotificationCategory
  priority: NotificationPriority
  title: string
  body: string | null
  isRead: boolean
  createdAt: number
  actionType: string | null
  actionPayload: string | null
}
