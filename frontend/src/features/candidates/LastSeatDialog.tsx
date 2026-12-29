import { Button } from '../../shared/ui/Button'
import { Modal } from '../../shared/ui/Modal'
import type { Candidate } from '../requisitions/types'

type LastSeatDialogProps = {
  candidate: Candidate
  remaining: number
  onConfirm: () => void
  onClose: () => void
}

export function LastSeatDialog({ candidate, remaining, onConfirm, onClose }: LastSeatDialogProps) {
  return (
    <Modal open title={`Contratar a ${candidate.fullName}`} onClose={onClose}>
      <p>
        Es el último puesto. La vacante se cierra
        {remaining > 0 &&
          (remaining === 1
            ? ' y el otro postulante en proceso queda descartado'
            : ` y los otros ${remaining} postulantes en proceso quedan descartados`)}
        .
      </p>
      <div className="mt-6 grid grid-cols-2 gap-3">
        <Button variant="secondary" onClick={onClose}>
          Volver
        </Button>
        <Button
          onClick={() => {
            onClose()
            onConfirm()
          }}
        >
          Contratar y cerrar
        </Button>
      </div>
    </Modal>
  )
}
