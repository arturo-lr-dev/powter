import { create } from 'zustand'
import type { Agent } from '../types/agent'

interface AgentState {
  agents: Record<string, Agent[]>
  activeAgentId: string | null
  setAgents: (workspaceId: string, agents: Agent[]) => void
  setActiveAgentId: (id: string | null) => void
  addAgent: (workspaceId: string, agent: Agent) => void
  removeAgent: (workspaceId: string, agentId: string) => void
  updateAgentStatus: (workspaceId: string, agentId: string, status: Agent['status']) => void
}

export const useAgentStore = create<AgentState>((set) => ({
  agents: {},
  activeAgentId: null,
  setAgents: (workspaceId, agents) =>
    set((s) => ({ agents: { ...s.agents, [workspaceId]: agents } })),
  setActiveAgentId: (id) => set({ activeAgentId: id }),
  addAgent: (workspaceId, agent) =>
    set((s) => ({
      agents: {
        ...s.agents,
        [workspaceId]: [...(s.agents[workspaceId] ?? []), agent],
      },
    })),
  removeAgent: (workspaceId, agentId) =>
    set((s) => ({
      agents: {
        ...s.agents,
        [workspaceId]: (s.agents[workspaceId] ?? []).filter((a) => a.id !== agentId),
      },
    })),
  updateAgentStatus: (workspaceId, agentId, status) =>
    set((s) => ({
      agents: {
        ...s.agents,
        [workspaceId]: (s.agents[workspaceId] ?? []).map((a) =>
          a.id === agentId ? { ...a, status } : a,
        ),
      },
    })),
}))
