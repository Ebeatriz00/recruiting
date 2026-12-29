import { X } from 'lucide-react'
import { Button } from '../../shared/ui/Button'
import { cn } from '../../shared/ui/cn'
import { Avatar } from '../requisitions/components/Avatar'
import { sourceLabels, stageLabels } from '../requisitions/labels'
import type { Candidate } from '../requisitions/types'
import { canAdvance, daysInStage, nextStage } from './pipeline'
import { SalaryGauge } from './SalaryGauge'

export type CandidateActions = {
  movingId?: string
  onAdvance: (candidate: Candidate) => void
  onReject: (candidate: Candidate) => void
  onDrag: (candidate: Candidate | null) => void
}

type CandidateCardProps = {
  candidate: Candidate
  salaryMax: number
  actions?: CandidateActions
}

const advanceLabel = ({ stage }: Candidate) => {
  const next = nextStage(stage)
  return next === 'hired' ? 'Contratar' : `Pasar a ${next && stageLabels[next].toLowerCase()}`
}

const waiting = (days: number) =>
  days === 0 ? 'desde hoy' : `hace ${days} ${days === 1 ? 'día' : 'días'}`

export function CandidateCard({ candidate, salaryMax, actions }: CandidateCardProps) {
  const moving = actions?.movingId === candidate.id

  return (
    <li
      draggable={!!actions && !actions.movingId}
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = 'move'
        event.dataTransfer.setData('text/plain', candidate.id)
        actions?.onDrag(candidate)
      }}
      onDragEnd={() => actions?.onDrag(null)}
      className={cn(
        'rounded-2xl bg-surface p-4 transition-opacity',
        actions && 'xl:cursor-grab',
        moving && 'opacity-50',
      )}
    >
      <div className="flex items-center gap-3">
        <Avatar name={candidate.fullName} />
        <div className="min-w-0 leading-tight">
          <p className="font-bold">{candidate.fullName}</p>
          <p className="mt-0.5 text-sm text-muted">
            {sourceLabels[candidate.source]}, {waiting(daysInStage(candidate))}
          </p>
        </div>
      </div>
      <div className="mt-3">
        <SalaryGauge candidate={candidate} salaryMax={salaryMax} />
      </div>
      {actions && (
        <div className="mt-3 flex gap-2">
          <Button
            variant="secondary"
            className="flex-1 px-2"
            loading={moving}
            disabled={!!actions.movingId || !canAdvance(candidate, salaryMax)}
            onClick={() => actions.onAdvance(candidate)}
          >
            {canAdvance(candidate, salaryMax) ? advanceLabel(candidate) : 'Supera el máximo'}
          </Button>
          <button
            type="button"
            aria-label={`Descartar a ${candidate.fullName}`}
            className="grid size-10 shrink-0 place-items-center rounded-control text-muted hover:bg-red-50 hover:text-red-800"
            onClick={() => actions.onReject(candidate)}
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>
      )}
    </li>
  )
}
