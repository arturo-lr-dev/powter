import { Command } from 'cmdk'
import { useUiStore } from '../../stores/uiStore'

export function CommandPalette() {
  const open = useUiStore((s) => s.commandPaletteOpen)
  const setOpen = useUiStore((s) => s.setCommandPaletteOpen)

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh]">
      <div
        className="fixed inset-0 bg-[var(--color-bg-overlay)] backdrop-blur-xl"
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />
      <Command
        className="relative z-10 w-full max-w-[640px] overflow-hidden rounded-[var(--radius-md)] border border-border-glow bg-bg-surface shadow-[var(--shadow-glow)]"
        onKeyDown={(e) => {
          if (e.key === 'Escape') setOpen(false)
        }}
      >
        <div className="flex items-center border-b border-border-default px-3">
          <span className="mr-2 font-mono text-[length:var(--font-size-sm)] text-accent-cyan">
            {'>'}
          </span>
          <Command.Input
            autoFocus
            placeholder="Type a command..."
            className="h-10 w-full border-none bg-transparent font-mono text-[length:var(--font-size-sm)] text-text-primary caret-accent-cyan outline-none placeholder:text-text-muted"
          />
        </div>
        <Command.List className="max-h-[300px] overflow-y-auto p-2">
          <Command.Empty className="py-6 text-center font-mono text-[length:var(--font-size-sm)] text-text-muted">
            No results found.
          </Command.Empty>
          <Command.Group
            heading="Navigation"
            className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[length:var(--font-size-xs)] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-text-muted"
          >
            <Command.Item
              className="flex cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] px-2 py-1.5 font-mono text-[length:var(--font-size-sm)] text-text-secondary aria-selected:bg-accent-cyan/10 aria-selected:text-accent-cyan"
              onSelect={() => setOpen(false)}
            >
              <span className="text-text-muted">Toggle sidebar</span>
              <span className="ml-auto text-[length:var(--font-size-xs)] text-text-muted">
                Cmd+B
              </span>
            </Command.Item>
            <Command.Item
              className="flex cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] px-2 py-1.5 font-mono text-[length:var(--font-size-sm)] text-text-secondary aria-selected:bg-accent-cyan/10 aria-selected:text-accent-cyan"
              onSelect={() => setOpen(false)}
            >
              <span className="text-text-muted">Toggle right panel</span>
              <span className="ml-auto text-[length:var(--font-size-xs)] text-text-muted">
                Cmd+Shift+A
              </span>
            </Command.Item>
          </Command.Group>
        </Command.List>
      </Command>
    </div>
  )
}
