import { Check, X } from 'lucide-react'
import { formatDay } from '../../../shared/format/format'
import { cn } from '../../../shared/ui/cn'
import type { Requisition, RequisitionStatus } from '../types'

type StepState = 'done' | 'current' | 'stopped' | 'waiting'

const progress: Record<RequisitionStatus, StepState[]> = {
  pending_approval: ['done', 'current', 'waiting', 'waiting'],
  open: ['done', 'done', 'current', 'waiting'],
  rejected: ['done', 'stopped', 'waiting', 'waiting'],
  filled: ['done', 'done', 'done', 'done'],
}

const markers: Record<StepState, string> = {
  done: 'bg-brand-500 text-white',
  current: 'border-4 border-brand-500 bg-peach',
  stopped: 'bg-red-700 text-white',
  waiting: 'border-2 border-line bg-surface',
}

export type PathDetails = Pick<
  Requisition,
  'status' | 'hired' | 'headcount' | 'requestedByName' | 'decidedAt'
> & { approverName: string; active: number }

const stepsFor = (path: PathDetails) => {
  const decided = path.decidedAt && formatDay(path.decidedAt)
  return [
    { title: 'Pedido', detail: path.requestedByName },
    {
      title: path.status === 'rejected' ? 'Rechazada' : 'Aprobación',
      detail: decided ? `Decidida el ${decided}` : `Decide ${path.approverName}`,
    },
    { title: 'Selección', detail: `${path.active} en proceso` },
    { title: 'Cubierta', detail: `${path.hired} de ${path.headcount}` },
  ]
}

export function ApprovalPath({ path }: { path: PathDetails }) {
  const states = progress[path.status]

  return (
    <ol className="grid gap-4 sm:grid-cols-4 sm:gap-0">
      {stepsFor(path).map(({ title, detail }, index) => (
        <li
          key={title}
          aria-current={states[index] === 'current' ? 'step' : undefined}
          className="relative flex items-center gap-3 sm:block"
        >
          {index < states.length - 1 && (
            <span
              aria-hidden
              className={cn(
                'absolute top-8 left-3.5 h-6 w-0.5 sm:top-3.5 sm:left-8 sm:h-0.5 sm:w-[calc(100%-2rem)]',
                states[index + 1] === 'waiting' ? 'bg-line' : 'bg-brand-500',
              )}
            />
          )}
          <span
            className={cn(
              'relative grid size-8 shrink-0 place-items-center rounded-full',
              markers[states[index]],
            )}
          >
            {states[index] === 'done' && <Check className="size-4" strokeWidth={3} aria-hidden />}
            {states[index] === 'stopped' && <X className="size-4" strokeWidth={3} aria-hidden />}
          </span>
          <span className="sm:mt-2 sm:block sm:pr-3">
            <span className="block font-bold">{title}</span>
            <span className="block text-sm text-muted">{detail}</span>
          </span>
        </li>
      ))}
    </ol>
  )
}
