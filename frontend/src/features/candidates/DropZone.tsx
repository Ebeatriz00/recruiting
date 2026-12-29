import { useState, type ReactNode } from 'react'
import { cn } from '../../shared/ui/cn'

type DropZoneProps = {
  label: string
  accepts: boolean
  dimmed: boolean
  onDrop: () => void
  className?: string
  children: ReactNode
}

export function DropZone({ label, accepts, dimmed, onDrop, className, children }: DropZoneProps) {
  const [over, setOver] = useState(false)

  return (
    <section
      aria-label={label}
      onDragOver={(event) => {
        if (!accepts) return
        event.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => {
        event.preventDefault()
        setOver(false)
        onDrop()
      }}
      className={cn(
        'rounded-panel p-3 transition',
        accepts
          ? 'bg-peach outline-2 outline-offset-2 outline-brand-500 outline-dashed'
          : className,
        accepts && over && 'scale-[1.02] outline-solid',
        dimmed && 'opacity-50',
      )}
    >
      {children}
    </section>
  )
}
