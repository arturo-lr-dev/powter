import { AppShell } from './components/workspace/AppShell'
import { ToastContainer } from './components/notifications/ToastContainer'
import { useAgentEventListeners } from './stores/agentStore'

function App() {
  // Wire Tauri agent event listeners into stores
  useAgentEventListeners()

  return (
    <>
      <AppShell />
      <ToastContainer />
    </>
  )
}

export default App
