import { useState } from 'react'
import { formatMoney } from '../../shared/format/format'
import { Alert } from '../../shared/ui/Alert'
import { Button } from '../../shared/ui/Button'
import { Modal } from '../../shared/ui/Modal'
import { TextArea } from '../../shared/ui/TextArea'
import { useAdvance, useRejectCandidate } from '../requisitions/api'
import { pipelineStages, sourceLabels, stageLabels } from '../requisitions/labels'
import type { Candidate } from '../requisitions/types'

const nextLabel = (candidate: Candidate) =>
  candidate.stage === 'offer'
    ? 'Contratar'
    : `Pasar a ${stageLabels[pipelineStages[pipelineStages.indexOf(candidate.stage) + 1]]}`

export function CandidateCard({
  candidate,
  canManage,
}: {
  candidate: Candidate
  canManage: boolean
}) {
  const advance = useAdvance()
  const reject = useRejectCandidate()
  const [rejecting, setRejecting] = useState(false)
  const [reason, setReason] = useState('')

  return (
    <li className="rounded-lg bg-white p-3 text-sm shadow-sm ring-1 ring-slate-200">
      <p className="font-medium">{candidate.fullName}</p>
      <p className="text-xs text-slate-500">
        {candidate.email} · {sourceLabels[candidate.source]}
      </p>
      <p className="mt-1 tabular-nums">Pretensión {formatMoney(candidate.expectedSalary)}</p>
      {advance.error && <Alert>{advance.error.message}</Alert>}
      {canManage && (
        <div className="mt-2 flex flex-wrap gap-1">
          <Button
            variant="secondary"
            loading={advance.isPending}
            onClick={() => advance.mutate(candidate.id)}
          >
            {nextLabel(candidate)}
          </Button>
          <Button variant="ghost" onClick={() => setRejecting(true)}>
            Descartar
          </Button>
        </div>
      )}
      <Modal
        open={rejecting}
        title={`Descartar a ${candidate.fullName}`}
        onClose={() => setRejecting(false)}
      >
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault()
            reject.mutate({ id: candidate.id, reason }, { onSuccess: () => setRejecting(false) })
          }}
        >
          <TextArea label="Motivo" value={reason} onChange={(e) => setReason(e.target.value)} />
          {reject.error && <Alert>{reject.error.message}</Alert>}
          <Button
            type="submit"
            className="self-end"
            disabled={reason.trim().length < 3}
            loading={reject.isPending}
          >
            Descartar
          </Button>
        </form>
      </Modal>
    </li>
  )
}
