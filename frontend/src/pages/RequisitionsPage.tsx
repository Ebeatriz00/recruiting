import { useState } from 'react'
import { useRequisitions } from '../features/requisitions/api'
import { NewRequisitionForm } from '../features/requisitions/components/NewRequisitionForm'
import { RequisitionsTable } from '../features/requisitions/components/RequisitionsTable'
import { useSession } from '../shared/auth/session'
import { Button } from '../shared/ui/Button'
import { Modal } from '../shared/ui/Modal'
import { PageHeader } from '../shared/ui/PageHeader'
import { QueryState } from '../shared/ui/QueryState'

export function RequisitionsPage() {
  const requisitions = useRequisitions()
  const [creating, setCreating] = useState(false)
  const canCreate = useSession()?.user.role !== 'approver'

  return (
    <>
      <PageHeader
        title="Vacantes"
        description="Cada vacante requiere la aprobación del responsable de su centro de costo."
        actions={canCreate && <Button onClick={() => setCreating(true)}>Nueva vacante</Button>}
      />
      <QueryState query={requisitions}>{(data) => <RequisitionsTable rows={data} />}</QueryState>
      <Modal open={creating} title="Nueva vacante" onClose={() => setCreating(false)}>
        {creating && <NewRequisitionForm />}
      </Modal>
    </>
  )
}
