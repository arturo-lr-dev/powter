export interface Workspace {
  id: string
  name: string
  icon: string | null
  rootDirectory: string
  createdAt: number
  updatedAt: number
  lastOpenedAt: number | null
  sortOrder: number | null
}

export interface WorkspaceUpdate {
  name?: string
  icon?: string | null
  sortOrder?: number | null
}
