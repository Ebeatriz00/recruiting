import { Link } from 'react-router'
import { formatDay, formatSoles } from '../../../shared/format/format'
import { QueryState } from '../../../shared/ui/QueryState'
import { useRequisition } from '../api'
import type { RequisitionSummary } from '../types'
import { DecisionForm } from './DecisionForm'
import { SeatCount } from './SeatCount'

export function ApprovalCard({ requisition }: { requisition: RequisitionSummary }) {
  const { id, title, code, costCenter, headcount, salaryMax } = requisition
  const detail = useRequisition(id)

  return (
    <article className="grid gap-8 rounded-panel bg-surface p-5 sm:p-8 lg:grid-cols-[1.4fr_1fr]">
      <div>
        <h2 className="text-2xl font-bold">
          <Link to={`/vacancies/${id}`} className="hover:underline">
            {title}
          </Link>
        </h2>
        <p className="text-muted">
          {code}, {costCenter}
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-x-8 gap-y-3">
          <div>
            <SeatCount hired={0} headcount={headcount} />
            <p className="mt-1 text-sm text-muted">
              {headcount} {headcount === 1 ? 'puesto' : 'puestos'}
            </p>
          </div>
          <p>
            <strong className="block text-2xl">{formatSoles(salaryMax * headcount)}</strong>
            <span className="text-sm text-muted">como máximo al mes</span>
          </p>
        </div>
        <QueryState query={detail}>
          {({ justification, requestedByName, createdAt }) => (
            <blockquote className="mt-5 rounded-control bg-accent-50 p-4">
              <p>{justification}</p>
              <footer className="mt-2 text-sm text-muted">
                {requestedByName}, {formatDay(createdAt)}
              </footer>
            </blockquote>
          )}
        </QueryState>
      </div>
      <DecisionForm requisitionId={id} />
    </article>
  )
}
