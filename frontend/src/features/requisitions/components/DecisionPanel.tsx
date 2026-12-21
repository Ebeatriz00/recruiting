import { useState } from 'react'
import { Alert } from '../../../shared/ui/Alert'
import { Button } from '../../../shared/ui/Button'
import { Card } from '../../../shared/ui/Card'
import { TextArea } from '../../../shared/ui/TextArea'
import { useDecide } from '../api'

export function DecisionPanel({ requisitionId }: { requisitionId: string }) {
  const decide = useDecide(requisitionId)
  const [note, setNote] = useState('')

  return (
    <Card className="flex flex-col gap-3">
      <h2 className="font-semibold">Tu decisión</h2>
      <TextArea
        label="Comentario (obligatorio para rechazar)"
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      {decide.error && <Alert>{decide.error.message}</Alert>}
      <div className="flex justify-end gap-2">
        <Button
          variant="secondary"
          disabled={!note.trim()}
          loading={decide.isPending}
          onClick={() => decide.mutate({ approve: false, note })}
        >
          Rechazar
        </Button>
        <Button
          loading={decide.isPending}
          onClick={() => decide.mutate({ approve: true, note: note || undefined })}
        >
          Aprobar vacante
        </Button>
      </div>
    </Card>
  )
}
