import type { McpServerConfig } from './agent'

export interface AgentTemplate {
  id: string
  name: string
  description: string
  model: string
  systemPrompt: string | null
  mcpServers: McpServerConfig[]
  allowedTools: string[] | null
  maxTokenBudget: number | null
  icon: string
  isBuiltIn: boolean
}

export const BUILT_IN_TEMPLATES: AgentTemplate[] = [
  {
    id: 'general',
    name: 'General',
    description: 'Balanced assistant for general tasks.',
    model: 'sonnet',
    systemPrompt: null,
    mcpServers: [],
    allowedTools: null,
    maxTokenBudget: null,
    icon: '◈',
    isBuiltIn: true,
  },
  {
    id: 'code-refactor',
    name: 'Code Refactor',
    description: 'Focused on improving code quality and structure.',
    model: 'opus',
    systemPrompt:
      'You are a code refactoring expert. Analyze the existing code and suggest or apply targeted improvements for readability, maintainability, and performance. Preserve behavior.',
    mcpServers: [],
    allowedTools: null,
    maxTokenBudget: 100000,
    icon: '⟲',
    isBuiltIn: true,
  },
  {
    id: 'test-writer',
    name: 'Test Writer',
    description: 'Writes comprehensive unit and integration tests.',
    model: 'sonnet',
    systemPrompt:
      'You are a test automation engineer. Write thorough unit and integration tests for the provided code. Follow existing test patterns and conventions.',
    mcpServers: [],
    allowedTools: null,
    maxTokenBudget: 80000,
    icon: '✓',
    isBuiltIn: true,
  },
  {
    id: 'doc-generator',
    name: 'Doc Generator',
    description: 'Generates documentation from code.',
    model: 'haiku',
    systemPrompt:
      'You are a documentation specialist. Generate clear, concise documentation for the provided code including JSDoc, docstrings, README sections, and usage examples.',
    mcpServers: [],
    allowedTools: null,
    maxTokenBudget: 50000,
    icon: '📄',
    isBuiltIn: true,
  },
  {
    id: 'code-reviewer',
    name: 'Code Reviewer',
    description: 'Reviews code for bugs, security, and style.',
    model: 'sonnet',
    systemPrompt:
      'You are a senior code reviewer. Review the provided code for correctness, security vulnerabilities, performance issues, and style consistency. Provide actionable feedback.',
    mcpServers: [],
    allowedTools: null,
    maxTokenBudget: 80000,
    icon: '◉',
    isBuiltIn: true,
  },
  {
    id: 'bug-fixer',
    name: 'Bug Fixer',
    description: 'Diagnoses and fixes bugs systematically.',
    model: 'opus',
    systemPrompt:
      'You are a debugging expert. Analyze the reported issue, identify the root cause, and provide a minimal targeted fix. Explain your reasoning.',
    mcpServers: [],
    allowedTools: null,
    maxTokenBudget: 120000,
    icon: '⚠',
    isBuiltIn: true,
  },
]
