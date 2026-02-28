import { type ReactNode, useCallback, useRef, useEffect, useState } from 'react'

interface ResizablePanelProps {
  children: ReactNode
  side: 'left' | 'right'
  defaultSize: number
  minSize: number
  maxSize: number
  onResize: (size: number) => void
  className?: string
}

export function ResizablePanel({
  children,
  side,
  defaultSize,
  minSize,
  maxSize,
  onResize,
  className = '',
}: ResizablePanelProps) {
  const [size, setSize] = useState(defaultSize)
  const dragging = useRef(false)
  const startX = useRef(0)
  const startSize = useRef(0)

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault()
      dragging.current = true
      startX.current = e.clientX
      startSize.current = size
      document.body.style.cursor = 'col-resize'
      document.body.style.userSelect = 'none'
    },
    [size],
  )

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!dragging.current) return
      const delta = side === 'right' ? startX.current - e.clientX : e.clientX - startX.current
      const newSize = Math.min(maxSize, Math.max(minSize, startSize.current + delta))
      setSize(newSize)
      onResize(newSize)
    }

    const handleMouseUp = () => {
      dragging.current = false
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [side, minSize, maxSize, onResize])

  return (
    <div className={`relative flex-shrink-0 ${className}`} style={{ width: size }}>
      <div
        className={`absolute top-0 z-10 h-full w-1 cursor-col-resize transition-colors hover:bg-accent-cyan/20 ${
          side === 'right' ? 'left-0' : 'right-0'
        }`}
        onMouseDown={handleMouseDown}
        aria-label="Resize panel"
        role="separator"
        aria-orientation="vertical"
      />
      {children}
    </div>
  )
}
