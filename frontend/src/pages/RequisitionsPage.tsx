import { Armchair, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { useRequisitions } from '../features/requisitions/api'
import { RequisitionRow } from '../features/requisitions/components/RequisitionRow'
import { statusLabels, toOptions } from '../features/requisitions/labels'
import type { RequisitionStatus, RequisitionSummary } from '../features/requisitions/types'
import { useSession } from '../shared/auth/session'
import { EmptyState } from '../shared/ui/EmptyState'
import { PageHeader } from '../shared/ui/PageHeader'
import { QueryState } from '../shared/ui/QueryState'
import { SegmentedFilter } from '../shared/ui/SegmentedFilter'

const openSeats = (requisitions: RequisitionSummary[]) =>
  requisitions
    .filter(({ status }) => status === 'open')
    .reduce((sum, { headcount, hired }) => sum + headcount - hired, 0)

function RequisitionList({ requisitions }: { requisitions: RequisitionSummary[] }) {
  const [status, setStatus] = useState<RequisitionStatus | 'all'>('all')
  const withStatus = (value: RequisitionStatus) => requisitions.filter((r) => r.status === value)
  const rows =
    status === 'all'
      ? toOptions(statusLabels).flatMap(({ value }) => withStatus(value))
      : withStatus(status)
  const seats = openSeats(requisitions)

  return (
    <>
      <p className="mb-6 text-4xl font-extrabold sm:text-6xl">
        {seats} {seats === 1 ? 'silla por ocupar' : 'sillas por ocupar'}
      </p>
      <div className="-mx-4 mb-5 overflow-x-auto px-4 lg:mx-0 lg:px-0">
        <SegmentedFilter
          label="Estado"
          value={status}
          options={[
            { value: 'all', label: 'Todas', count: requisitions.length },
            ...toOptions(statusLabels).map((option) => ({
              ...option,
              count: withStatus(option.value).length,
            })),
          ]}
          onChange={setStatus}
        />
      </div>
      {rows.length === 0 ? (
        <EmptyState icon={Armchair} title="No hay vacantes en este estado" />
      ) : (
        <ul className="flex flex-col gap-3">
          {rows.map((requisition) => (
            <li key={requisition.id}>
              <RequisitionRow requisition={requisition} />
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

export function RequisitionsPage() {
  const requisitions = useRequisitions()
  const canCreate = useSession()?.user.role !== 'approver'

  return (
    <>
      <PageHeader
        title="Vacantes"
        actions={
          canCreate && (
            <Link
              to="/vacancies/new"
              className="inline-flex min-h-10 items-center gap-2 rounded-control bg-brand-500 px-4 text-sm font-semibold text-white hover:bg-brand-600"
            >
              <Plus className="size-4" aria-hidden />
              Pedir vacante
            </Link>
          )
        }
      />
      <QueryState query={requisitions}>
        {(data) => <RequisitionList requisitions={data} />}
      </QueryState>
    </>
  )
}
