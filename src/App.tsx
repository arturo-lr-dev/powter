import { useEffect, useState } from 'react'
import { ping } from '@/lib/tauri'

type ConnectionStatus = 'connecting' | 'connected' | 'error'

function App() {
  const [status, setStatus] = useState<ConnectionStatus>('connecting')

  useEffect(() => {
    ping()
      .then(() => setStatus('connected'))
      .catch(() => setStatus('error'))
  }, [])

  return (
    <div className="flex h-screen flex-col items-center justify-center bg-bg-void text-text-primary">
      <h1 className="mb-6 font-mono text-4xl font-bold tracking-tight text-accent-cyan">POWTER</h1>
      <p className="mb-2 font-mono text-sm text-text-secondary">
        The Agentic Workspace for Claude Code
      </p>
      <div className="mt-8 flex items-center gap-2 font-mono text-xs uppercase">
        <span
          className={`inline-block h-2 w-2 rounded-full ${
            status === 'connected'
              ? 'bg-accent-cyan shadow-glow-sm'
              : status === 'error'
                ? 'bg-status-error'
                : 'animate-pulse bg-text-muted'
          }`}
        />
        <span
          className={
            status === 'connected'
              ? 'text-accent-cyan'
              : status === 'error'
                ? 'text-status-error'
                : 'text-text-muted'
          }
        >
          {status === 'connected'
            ? 'IPC CONNECTED'
            : status === 'error'
              ? 'IPC ERROR'
              : 'CONNECTING...'}
        </span>
      </div>
    </div>
  )
}

export default App
