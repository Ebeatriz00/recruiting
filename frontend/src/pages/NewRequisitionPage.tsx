import { useCostCenters } from '../features/requisitions/api'
import { RequisitionForm } from '../features/requisitions/components/RequisitionForm'
import { PageHeader } from '../shared/ui/PageHeader'
import { QueryState } from '../shared/ui/QueryState'

export function NewRequisitionPage() {
  const costCenters = useCostCenters()

  return (
    <>
      <PageHeader title="Pedir una vacante" />
      <QueryState query={costCenters}>
        {(data) => <RequisitionForm costCenters={data} />}
      </QueryState>
    </>
  )
}
