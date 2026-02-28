import { render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { describe, it, expect } from 'vitest'
import App from './App'

function renderWithProviders(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>)
}

describe('App', () => {
  it('renders title', () => {
    renderWithProviders(<App />)
    expect(screen.getByText('POWTER')).toBeInTheDocument()
  })

  it('shows connected status after ping', async () => {
    renderWithProviders(<App />)
    await waitFor(() => {
      expect(screen.getByText('IPC CONNECTED')).toBeInTheDocument()
    })
  })
})
