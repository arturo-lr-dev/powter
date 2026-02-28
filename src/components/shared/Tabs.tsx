import { useCallback } from 'react'

interface Tab {
  id: string
  label: string
}

interface TabsProps {
  tabs: Tab[]
  activeTab: string
  onTabChange: (id: string) => void
}

export function Tabs({ tabs, activeTab, onTabChange }: TabsProps) {
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      const currentIndex = tabs.findIndex((t) => t.id === activeTab)
      if (currentIndex === -1) return

      let nextIndex: number | undefined
      if (e.key === 'ArrowRight') {
        nextIndex = (currentIndex + 1) % tabs.length
      } else if (e.key === 'ArrowLeft') {
        nextIndex = (currentIndex - 1 + tabs.length) % tabs.length
      }

      if (nextIndex !== undefined) {
        e.preventDefault()
        const nextTab = tabs[nextIndex]
        if (nextTab) {
          onTabChange(nextTab.id)
        }
      }
    },
    [tabs, activeTab, onTabChange],
  )

  return (
    <div
      className="flex gap-0 border-b border-border-default"
      role="tablist"
      onKeyDown={handleKeyDown}
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onTabChange(tab.id)}
            className={`cursor-pointer border-b-2 px-3 py-2 font-mono text-[length:var(--font-size-xs)] uppercase tracking-wider transition-all duration-[var(--duration-base)] ${
              isActive
                ? 'border-accent-cyan bg-accent-cyan/5 text-accent-cyan'
                : 'border-transparent text-text-muted hover:border-text-muted/30 hover:text-text-secondary'
            }`}
          >
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}
