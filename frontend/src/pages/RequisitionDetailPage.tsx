import { UserPlus } from 'lucide-react'
import { useState } from 'react'
import { useParams } from 'react-router'
import { CandidateBoard } from '../features/candidates/CandidateBoard'
import { CandidateForm } from '../features/candidates/CandidateForm'
import { useRequisition } from '../features/requisitions/api'
import { ApprovalPath } from '../features/requisitions/components/ApprovalPath'
import { DecisionForm } from '../features/requisitions/components/DecisionForm'
import type { Requisition } from '../features/requisitions/types'
import { useSession } from '../shared/auth/session'
import type { User } from '../shared/auth/types'
import { formatSoles } from '../shared/format/format'
import { Button } from '../shared/ui/Button'
import { Modal } from '../shared/ui/Modal'
import { PageHeader } from '../shared/ui/PageHeader'
import { QueryState } from '../shared/ui/QueryState'

const canDecide = (user: User | undefined, { status, costCenter }: Requisition) =>
  status === 'pending_approval' && (user?.role === 'admin' || costCenter.approverId === user?.id)

const activeCount = ({ candidates }: Requisition) =>
  candidates.filter(({ stage }) => stage !== 'hired' && stage !== 'rejected').length

function RequisitionDetail({ requisition }: { requisition: Requisition }) {
  const user = useSession()?.user
  const [adding, setAdding] = useState(false)
  const { id, code, title, status, costCenter, salaryMax, justification, decisionNote } =
    requisition
  const canManage = user?.role !== 'approver' && status === 'open'
  const wasApproved = status === 'open' || status === 'filled'

  return (
    <>
      <PageHeader
        title={title}
        description={`${code}, ${costCenter.name}. Sueldo máximo ${formatSoles(salaryMax)}.`}
        actions={
          canManage && (
            <Button onClick={() => setAdding(true)}>
              <UserPlus className="size-4" aria-hidden />
              Agregar postulante
            </Button>
          )
        }
      />
      <div className="mb-6 rounded-panel bg-surface p-5 sm:p-6">
        <ApprovalPath
          path={{
            ...requisition,
            approverName: costCenter.approverName,
            active: activeCount(requisition),
          }}
        />
        <p className="mt-5 border-t border-line pt-4 text-muted">{justification}</p>
        {decisionNote && (
          <p className="mt-2">
            <strong>Comentario de la decisión:</strong> {decisionNote}
          </p>
        )}
      </div>
      {canDecide(user, requisition) && (
        <section className="max-w-xl rounded-panel bg-surface p-5 sm:p-6">
          <h2 className="mb-4 text-lg font-bold">Tu decisión</h2>
          <DecisionForm requisitionId={id} />
        </section>
      )}
      {wasApproved && <CandidateBoard requisition={requisition} canManage={canManage} />}
      <Modal
        open={adding}
        placement="side"
        title="Agregar postulante"
        onClose={() => setAdding(false)}
      >
        <CandidateForm requisitionId={id} salaryMax={salaryMax} onDone={() => setAdding(false)} />
      </Modal>
    </>
  )
}

export function RequisitionDetailPage() {
  const { id = '' } = useParams()
  const requisition = useRequisition(id)

  return (
    <QueryState query={requisition}>
      {(data) => <RequisitionDetail key={data.id} requisition={data} />}
    </QueryState>
  )
}
