import { useApprovals } from '../features/requisitions/api'
import { RequisitionsTable } from '../features/requisitions/components/RequisitionsTable'
import { PageHeader } from '../shared/ui/PageHeader'
import { QueryState } from '../shared/ui/QueryState'

export function ApprovalsPage() {
  const approvals = useApprovals()

  return (
    <>
      <PageHeader
        title="Por aprobar"
        description="Vacantes de tus centros de costo que esperan tu decisión."
      />
      <QueryState query={approvals}>
        {(data) => <RequisitionsTable rows={data} empty="No tienes vacantes pendientes" />}
      </QueryState>
    </>
  )
}
