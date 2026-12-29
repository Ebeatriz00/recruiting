import { formatSoles } from '../../../shared/format/format'
import type { CostCenter } from '../types'
import { SeatCount } from './SeatCount'

type RequisitionPreviewProps = {
  title?: string
  headcount?: number
  salaryMax?: number
  costCenter?: CostCenter
}

const MAX_SEATS = 20

export function RequisitionPreview({
  title,
  headcount = 0,
  salaryMax = 0,
  costCenter,
}: RequisitionPreviewProps) {
  const seats = Math.min(MAX_SEATS, Math.max(0, Math.trunc(headcount || 0)))

  return (
    <aside aria-live="polite" className="rounded-panel bg-accent-50 p-6 lg:sticky lg:top-8">
      <p className="text-xl font-bold">{title?.trim() || 'Tu nueva vacante'}</p>
      <div className="mt-4">
        <SeatCount hired={0} headcount={seats} />
      </div>
      <p className="mt-5 text-3xl font-extrabold">{formatSoles(seats * (salaryMax || 0))}</p>
      <p className="text-sm text-muted">como máximo al mes, en total</p>
      <p className="mt-5 border-t border-ink/15 pt-4">
        {costCenter
          ? `La decide ${costCenter.approver.fullName}, de ${costCenter.name}.`
          : 'Elige el centro de costo para saber quién la decide.'}
      </p>
    </aside>
  )
}
