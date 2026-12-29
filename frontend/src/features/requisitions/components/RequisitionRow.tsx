import { Link } from 'react-router'
import { formatSoles } from '../../../shared/format/format'
import { cn } from '../../../shared/ui/cn'
import { statusLabels } from '../labels'
import type { RequisitionStatus, RequisitionSummary } from '../types'
import { SeatCount } from './SeatCount'

const tones: Record<RequisitionStatus, string> = {
  pending_approval: 'bg-peach text-ink',
  open: 'bg-brand-500 text-white',
  rejected: 'bg-red-50 text-red-800',
  filled: 'bg-brand-50 text-brand-600',
}

export function RequisitionRow({ requisition }: { requisition: RequisitionSummary }) {
  const { id, code, title, costCenter, salaryMax, status, activeCandidates, hired, headcount } =
    requisition

  return (
    <Link
      to={`/vacancies/${id}`}
      className="grid items-center gap-x-6 gap-y-3 rounded-panel bg-surface px-5 py-5 hover:bg-accent-50 sm:grid-cols-[1fr_auto] lg:grid-cols-[1fr_9rem_9rem_8rem_8rem]"
    >
      <span>
        <span className="block text-xl font-bold">{title}</span>
        <span className="text-sm text-muted">
          {code}, {costCenter}
        </span>
      </span>
      <SeatCount hired={hired} headcount={headcount} />
      <span className="text-sm">
        <strong className="text-lg">{activeCandidates}</strong> en proceso
      </span>
      <span className="text-sm">Hasta {formatSoles(salaryMax)}</span>
      <span className={cn('w-fit rounded-full px-3 py-1 text-sm font-semibold', tones[status])}>
        {statusLabels[status]}
      </span>
    </Link>
  )
}
