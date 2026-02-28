import { create } from 'zustand'
import { useEffect } from 'react'
import type { Agent, AgentConfig, AgentStatus, PendingPermission } from '../types/agent'
import {
  spawnAgent,
  terminateAgent,
  pauseAgent,
  resumeAgent,
  listAgents,
  sendMessage,
} from '../lib/tauri'
import {
  onEvent,
  TauriEvents,
  type AgentStatusChangedPayload,
  type AgentTokenUpdatePayload,
  type AgentPermissionPayload,
} from '../lib/events'
import { useNotificationStore } from './notificationStore'

interface AgentState {
  agents: Map<string, Agent>
  activeAgentId: string | null
  pendingPermissions: PendingPermission[]

  // Selectors
  agentsByWorkspace: (workspaceId: string) => Agent[]
  getAgent: (id: string) => Agent | undefined

  // Mutations
  setActiveAgent: (id: string | null) => void
  upsertAgent: (agent: Agent) => void
  removeAgent: (id: string) => void
  updateAgentStatus: (id: string, status: AgentStatus, currentAction?: string) => void
  updateTokenUsage: (id: string, input: number, output: number) => void
  addPendingPermission: (p: PendingPermission) => void
  removePendingPermission: (requestId: string) => void

  // IPC actions
  spawn: (
    workspaceId: string,
    sessionId: string,
    config: AgentConfig & { name: string; workingDirectory: string },
  ) => Promise<Agent>
  terminate: (agentId: string) => Promise<void>
  pause: (agentId: string) => Promise<void>
  resume: (agentId: string) => Promise<void>
  send: (agentId: string, message: string) => Promise<void>
  loadAll: () => Promise<void>
}

export const useAgentStore = create<AgentState>((set, get) => ({
  agents: new Map(),
  activeAgentId: null,
  pendingPermissions: [],

  agentsByWorkspace: (workspaceId) =>
    Array.from(get().agents.values()).filter((a) => a.workspaceId === workspaceId),

  getAgent: (id) => get().agents.get(id),

  setActiveAgent: (id) => set({ activeAgentId: id }),

  upsertAgent: (agent) =>
    set((s) => {
      const m = new Map(s.agents)
      m.set(agent.id, agent)
      return { agents: m }
    }),

  removeAgent: (id) =>
    set((s) => {
      const m = new Map(s.agents)
      m.delete(id)
      return {
        agents: m,
        activeAgentId: s.activeAgentId === id ? null : s.activeAgentId,
      }
    }),

  updateAgentStatus: (id, status, currentAction) =>
    set((s) => {
      const agent = s.agents.get(id)
      if (!agent) return s
      const m = new Map(s.agents)
      m.set(id, { ...agent, status, currentAction: currentAction ?? agent.currentAction })
      return { agents: m }
    }),

  updateTokenUsage: (id, input, output) =>
    set((s) => {
      const agent = s.agents.get(id)
      if (!agent) return s
      const m = new Map(s.agents)
      m.set(id, { ...agent, tokenUsage: { input, output } })
      return { agents: m }
    }),

  addPendingPermission: (p) =>
    set((s) => ({ pendingPermissions: [...s.pendingPermissions, p] })),

  removePendingPermission: (requestId) =>
    set((s) => ({
      pendingPermissions: s.pendingPermissions.filter((p) => p.requestId !== requestId),
    })),

  spawn: async (workspaceId, sessionId, config) => {
    const agentInfo = await spawnAgent({
      workspaceId,
      sessionId,
      name: config.name,
      model: config.model,
      workingDirectory: config.workingDirectory,
      systemPrompt: config.systemPrompt ?? undefined,
      maxTokens: config.maxTokenBudget ?? undefined,
    })
    const agent: Agent = {
      ...(agentInfo as unknown as Agent),
      workspaceId,
      sessionId,
      status: 'idle',
      currentAction: null,
      startedAt: Date.now(),
      tokenUsage: { input: 0, output: 0 },
      config,
    }
    get().upsertAgent(agent)
    get().setActiveAgent(agent.id)
    return agent
  },

  terminate: async (agentId) => {
    await terminateAgent(agentId)
    get().removeAgent(agentId)
  },

  pause: async (agentId) => {
    await pauseAgent(agentId)
    get().updateAgentStatus(agentId, 'paused')
  },

  resume: async (agentId) => {
    await resumeAgent(agentId)
    get().updateAgentStatus(agentId, 'running')
  },

  send: async (agentId, message) => {
    await sendMessage(agentId, message)
    get().updateAgentStatus(agentId, 'running', 'Processing prompt…')
  },

  loadAll: async () => {
    const agents = await listAgents()
    for (const a of agents) {
      get().upsertAgent(a as unknown as Agent)
    }
  },
}))

/** Subscribe to Tauri agent events and update the store accordingly. */
export function useAgentEventListeners() {
  const {
    updateAgentStatus,
    updateTokenUsage,
    addPendingPermission,
    removePendingPermission,
    removeAgent,
  } = useAgentStore()
  const { addNotification } = useNotificationStore()

  useEffect(() => {
    const unlisteners: (() => void)[] = []

    onEvent<AgentStatusChangedPayload>(TauriEvents.AGENT_STATUS_CHANGED, (p) => {
      updateAgentStatus(p.agentId, p.status as AgentStatus)
      if (p.status === 'complete') {
        addNotification({
          id: crypto.randomUUID(),
          workspaceId: null,
          sessionId: null,
          agentName: null,
          category: 'task_complete',
          priority: 'high',
          title: 'Agent complete',
          body: p.reason ?? null,
          isRead: false,
          createdAt: Date.now(),
          action: null,
        })
      }
    }).then((fn) => unlisteners.push(fn))

    onEvent<AgentTokenUpdatePayload>(TauriEvents.AGENT_TOKEN_UPDATE, (p) => {
      updateTokenUsage(p.agentId, p.inputTokens, p.outputTokens)
    }).then((fn) => unlisteners.push(fn))

    onEvent<AgentPermissionPayload>(TauriEvents.AGENT_PERMISSION_REQUEST, (p) => {
      addPendingPermission({
        requestId: p.requestId,
        agentId: p.agentId,
        toolName: p.toolName,
        description: p.description,
        createdAtMs: Date.now(),
      })
      addNotification({
        id: crypto.randomUUID(),
        workspaceId: null,
        sessionId: null,
        agentName: null,
        category: 'permission_required',
        priority: 'critical',
        title: `Permission: ${p.toolName}`,
        body: p.description,
        isRead: false,
        createdAt: Date.now(),
        action: { type: 'approve_permission', requestId: p.requestId },
      })
    }).then((fn) => unlisteners.push(fn))

    return () => unlisteners.forEach((fn) => fn())
  }, [updateAgentStatus, updateTokenUsage, addPendingPermission, addNotification])
}
