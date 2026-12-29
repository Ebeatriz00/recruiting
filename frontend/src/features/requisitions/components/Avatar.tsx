import { cn } from '../../../shared/ui/cn'

const initials = (name: string) =>
  name
    .split(' ')
    .slice(0, 2)
    .map((word) => word[0])
    .join('')

export function Avatar({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'grid size-10 shrink-0 place-items-center rounded-full bg-peach text-sm font-bold text-ink',
        className,
      )}
    >
      {initials(name)}
    </span>
  )
}
