import { Stamp } from 'lucide-react'
import { useApprovals } from '../features/requisitions/api'
import { ApprovalCard } from '../features/requisitions/components/ApprovalCard'
import { EmptyState } from '../shared/ui/EmptyState'
import { PageHeader } from '../shared/ui/PageHeader'
import { QueryState } from '../shared/ui/QueryState'

export function ApprovalsPage() {
  const approvals = useApprovals()

  return (
    <>
      <PageHeader title="Por aprobar" description="Vacantes que esperan tu decisión." />
      <QueryState query={approvals}>
        {(requisitions) =>
          requisitions.length === 0 ? (
            <EmptyState
              icon={Stamp}
              title="No tienes vacantes por decidir"
              description="Cuando alguien pida una vacante de tus centros de costo, aparecerá aquí."
            />
          ) : (
            <ul className="flex flex-col gap-5">
              {requisitions.map((requisition) => (
                <li key={requisition.id}>
                  <ApprovalCard requisition={requisition} />
                </li>
              ))}
            </ul>
          )
        }
      </QueryState>
    </>
  )
}
