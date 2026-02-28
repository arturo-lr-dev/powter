import { Terminal } from 'lucide-react'
import { MainHeader } from './MainHeader'
import { PromptInput } from './PromptInput'
import { EmptyState } from '../shared/EmptyState'
import { ScrollArea } from '../shared/ScrollArea'

export function MainPanel() {
  return (
    <div className="flex min-w-0 flex-1 flex-col bg-bg-base">
      <MainHeader />
      <ScrollArea className="flex flex-1 items-center justify-center">
        <EmptyState
          icon={<Terminal />}
          title="No active session"
          description="Start a new agent or select an existing session to begin."
        />
      </ScrollArea>
      <PromptInput />
    </div>
  )
}
