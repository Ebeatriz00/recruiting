import { useState } from 'react'
import { Alert } from '../../shared/ui/Alert'
import { Button } from '../../shared/ui/Button'
import { Modal } from '../../shared/ui/Modal'
import { TextArea } from '../../shared/ui/TextArea'
import { useRejectCandidate } from '../requisitions/api'
import type { Candidate } from '../requisitions/types'

const MIN_REASON = 3

export function RejectDialog({
  candidate,
  onClose,
}: {
  candidate: Candidate
  onClose: () => void
}) {
  const reject = useRejectCandidate()
  const [reason, setReason] = useState('')

  return (
    <Modal open title={`Descartar a ${candidate.fullName}`} onClose={onClose}>
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          reject.mutate({ id: candidate.id, reason: reason.trim() }, { onSuccess: onClose })
        }}
      >
        <TextArea
          label="Motivo"
          maxLength={300}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
        />
        {reject.error && <Alert>{reject.error.message}</Alert>}
        <Button
          type="submit"
          disabled={reason.trim().length < MIN_REASON}
          loading={reject.isPending}
        >
          Descartar postulante
        </Button>
      </form>
    </Modal>
  )
}
