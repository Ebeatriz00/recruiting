import { useState } from 'react'
import { Alert } from '../../../shared/ui/Alert'
import { Button } from '../../../shared/ui/Button'
import { TextArea } from '../../../shared/ui/TextArea'
import { useDecide } from '../api'

export function DecisionForm({ requisitionId }: { requisitionId: string }) {
  const decide = useDecide(requisitionId)
  const [note, setNote] = useState('')
  const [missingNote, setMissingNote] = useState(false)

  const reject = () => {
    if (note.trim()) decide.mutate({ approve: false, note })
    else setMissingNote(true)
  }

  return (
    <div className="flex flex-col gap-4">
      <TextArea
        label="Comentario, obligatorio si rechazas"
        rows={3}
        maxLength={500}
        value={note}
        error={missingNote && !note.trim() ? 'Escribe el motivo del rechazo' : undefined}
        onChange={(event) => setNote(event.target.value)}
      />
      {decide.error && <Alert>{decide.error.message}</Alert>}
      <div className="grid grid-cols-2 gap-3">
        <Button
          variant="secondary"
          className="min-h-12"
          disabled={decide.isPending}
          onClick={reject}
        >
          Rechazar
        </Button>
        <Button
          className="min-h-12"
          loading={decide.isPending}
          onClick={() => decide.mutate({ approve: true, note: note.trim() || undefined })}
        >
          Aprobar
        </Button>
      </div>
    </div>
  )
}
