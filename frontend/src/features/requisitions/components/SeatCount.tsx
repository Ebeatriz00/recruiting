import { Armchair } from 'lucide-react'

export function SeatCount({ hired, headcount }: { hired: number; headcount: number }) {
  return (
    <span
      role="img"
      aria-label={`${hired} de ${headcount} puestos cubiertos`}
      className="flex flex-wrap gap-1"
    >
      {Array.from({ length: headcount }, (_, index) => (
        <Armchair
          key={index}
          className={index < hired ? 'size-6 fill-peach text-brand-500' : 'size-6 text-muted'}
          strokeWidth={index < hired ? 2 : 1.25}
        />
      ))}
    </span>
  )
}
