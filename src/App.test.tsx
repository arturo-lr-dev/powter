import { render, screen, act } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { describe, it, expect, beforeEach } from 'vitest'
import App from './App'
import { useUiStore } from './stores/uiStore'

function renderWithProviders(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>)
}

beforeEach(() => {
  useUiStore.setState({ commandPaletteOpen: false })
})

describe('App', () => {
  it('renders the three-panel layout', () => {
    renderWithProviders(<App />)
    expect(screen.getByLabelText('Workspace sidebar')).toBeInTheDocument()
    expect(screen.getByLabelText('Prompt input')).toBeInTheDocument()
  })

  it('renders sidebar navigation', () => {
    renderWithProviders(<App />)
    expect(screen.getByLabelText('Workspace sidebar')).toBeInTheDocument()
    expect(screen.getByLabelText('New workspace')).toBeInTheDocument()
    expect(screen.getByLabelText('Settings')).toBeInTheDocument()
  })

  it('renders main panel with empty state', () => {
    renderWithProviders(<App />)
    expect(screen.getByText('No active session')).toBeInTheDocument()
  })

  it('opens command palette when store is toggled', async () => {
    renderWithProviders(<App />)
    expect(screen.queryByPlaceholderText('Type a command...')).not.toBeInTheDocument()

    act(() => {
      useUiStore.getState().setCommandPaletteOpen(true)
    })

    expect(await screen.findByPlaceholderText('Type a command...')).toBeInTheDocument()
  })
})
