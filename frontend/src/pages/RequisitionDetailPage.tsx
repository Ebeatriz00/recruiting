import { useState } from 'react'
import { useParams } from 'react-router'
import { CandidateBoard } from '../features/candidates/CandidateBoard'
import { NewCandidateForm } from '../features/candidates/NewCandidateForm'
import { useRequisition } from '../features/requisitions/api'
import { DecisionPanel } from '../features/requisitions/components/DecisionPanel'
import { StatusBadge } from '../features/requisitions/components/StatusBadge'
import type { Requisition } from '../features/requisitions/types'
import { useSession } from '../shared/auth/session'
import type { User } from '../shared/auth/types'
import { formatMoney } from '../shared/format/format'
import { Button } from '../shared/ui/Button'
import { Card } from '../shared/ui/Card'
import { Modal } from '../shared/ui/Modal'
import { PageHeader } from '../shared/ui/PageHeader'
import { QueryState } from '../shared/ui/QueryState'
import { Stat } from '../shared/ui/Stat'

const canDecide = (user: User | undefined, requisition: Requisition) =>
  requisition.status === 'pending_approval' &&
  (user?.role === 'admin' || requisition.costCenter.approverId === user?.id)

function Details({ requisition }: { requisition: Requisition }) {
  return (
    <Card>
      <dl>
        <Stat label="Centro de costo" value={requisition.costCenter.name} />
        <Stat label="Aprueba" value={requisition.costCenter.approverName} />
        <Stat label="Solicitó" value={requisition.requestedByName} />
        <Stat label="Puestos cubiertos" value={`${requisition.hired} / ${requisition.headcount}`} />
        <Stat label="Sueldo máximo" value={formatMoney(requisition.salaryMax)} />
      </dl>
      <p className="mt-3 text-sm text-slate-600">{requisition.justification}</p>
      {requisition.decisionNote && (
        <p className="mt-2 text-sm text-slate-500">Decisión: {requisition.decisionNote}</p>
      )}
    </Card>
  )
}

export function RequisitionDetailPage() {
  const { id = '' } = useParams()
  const requisition = useRequisition(id)
  const user = useSession()?.user
  const [adding, setAdding] = useState(false)
  const canManage = user?.role !== 'approver'

  return (
    <QueryState query={requisition}>
      {(data) => (
        <div className="flex flex-col gap-6">
          <PageHeader
            title={`${data.code} · ${data.title}`}
            description={<StatusBadge status={data.status} />}
            actions={
              canManage &&
              data.status === 'open' && (
                <Button onClick={() => setAdding(true)}>Agregar postulante</Button>
              )
            }
          />
          <div className="grid gap-6 lg:grid-cols-2">
            <Details requisition={data} />
            {canDecide(user, data) && <DecisionPanel requisitionId={data.id} />}
          </div>
          {data.candidates.length > 0 && (
            <CandidateBoard
              candidates={data.candidates}
              canManage={canManage && data.status === 'open'}
            />
          )}
          <Modal open={adding} title="Nuevo postulante" onClose={() => setAdding(false)}>
            {adding && <NewCandidateForm requisitionId={data.id} onDone={() => setAdding(false)} />}
          </Modal>
        </div>
      )}
    </QueryState>
  )
}
