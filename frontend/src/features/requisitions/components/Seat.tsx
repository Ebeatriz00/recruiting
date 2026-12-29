import { cn } from '../../../shared/ui/cn'
import { Avatar } from './Avatar'

type SeatProps = { name: string | null; delay?: number; onDark?: boolean }

export function Seat({ name, delay = 0, onDark = false }: SeatProps) {
  return (
    <div className="flex flex-col items-center">
      <div className="h-14">
        {name && (
          <div className="animate-sit" style={{ animationDelay: `${delay}ms` }}>
            <Avatar name={name} className="size-14 text-lg" />
          </div>
        )}
      </div>
      <svg
        viewBox="0 0 80 62"
        aria-hidden
        className={cn('-mt-1 w-full max-w-24', onDark ? 'text-white' : 'text-brand-500')}
      >
        <path
          d="M8 6v30q0 6 6 6h52q6 0 6-6V6M8 24h64M18 42v16M62 42v16"
          fill="none"
          stroke="currentColor"
          strokeWidth={name ? 7 : 2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={name ? undefined : '6 6'}
        />
      </svg>
    </div>
  )
}
