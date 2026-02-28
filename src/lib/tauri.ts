import { invoke } from '@tauri-apps/api/core'
import type { Workspace, WorkspaceUpdate } from '../types/workspace'
import type { Session } from '../types/session'
import type { Block, BlockPage } from '../types/block'
import type { AppNotification } from '../types/notification'
import type { GitInfo } from '../types/git'

/** Ping the Rust backend to verify IPC bridge. */
export async function ping(): Promise<string> {
  return invoke<string>('ping')
}

// Workspace commands
export async function createWorkspace(
  name: string,
  rootDirectory: string,
  icon?: string,
): Promise<Workspace> {
  return invoke<Workspace>('create_workspace', { name, rootDirectory, icon })
}

export async function listWorkspaces(): Promise<Workspace[]> {
  return invoke<Workspace[]>('list_workspaces')
}

export async function getWorkspace(id: string): Promise<Workspace> {
  return invoke<Workspace>('get_workspace', { id })
}

export async function updateWorkspace(id: string, updates: WorkspaceUpdate): Promise<Workspace> {
  return invoke<Workspace>('update_workspace', { id, ...updates })
}

export async function deleteWorkspace(id: string): Promise<void> {
  await invoke('delete_workspace', { id })
}

export async function getGitInfo(workspaceRoot: string): Promise<GitInfo> {
  return invoke<GitInfo>('get_git_info', { workspaceRoot })
}

export async function readClaudeMd(workspaceRoot: string): Promise<string | null> {
  return invoke<string | null>('read_claude_md', { workspaceRoot })
}

export async function writeClaudeMd(workspaceRoot: string, content: string): Promise<void> {
  await invoke('write_claude_md', { workspaceRoot, content })
}

// Session commands
export async function listSessions(workspaceId: string): Promise<Session[]> {
  return invoke<Session[]>('list_sessions', { workspaceId })
}

export async function getSession(id: string): Promise<Session> {
  return invoke<Session>('get_session', { id })
}

export async function getSessionBlocks(
  sessionId: string,
  cursor?: string,
  limit?: number,
): Promise<BlockPage> {
  return invoke<BlockPage>('get_session_blocks', { sessionId, cursor, limit })
}

export async function searchBlocks(sessionId: string, query: string): Promise<Block[]> {
  return invoke<Block[]>('search_blocks', { sessionId, query })
}

export async function pinBlock(id: string, pinned: boolean): Promise<void> {
  await invoke('pin_block', { id, pinned })
}

export async function collapseBlock(id: string, collapsed: boolean): Promise<void> {
  await invoke('collapse_block', { id, collapsed })
}

// Notification commands
export async function listNotifications(
  workspaceId: string,
  unreadOnly?: boolean,
): Promise<AppNotification[]> {
  return invoke<AppNotification[]>('list_notifications', { workspaceId, unreadOnly })
}

export async function markNotificationRead(id: string): Promise<void> {
  await invoke('mark_notification_read', { id })
}

export async function clearNotifications(workspaceId: string): Promise<void> {
  await invoke('clear_notifications', { workspaceId })
}

// Settings commands
export async function getSetting(namespace: string, key: string): Promise<string | null> {
  return invoke<string | null>('get_setting', { namespace, key })
}

export async function setSetting(namespace: string, key: string, value: string): Promise<void> {
  await invoke('set_setting', { namespace, key, value })
}

export async function getAllSettings(namespace: string): Promise<Record<string, string>> {
  return invoke<Record<string, string>>('get_all_settings', { namespace })
}
