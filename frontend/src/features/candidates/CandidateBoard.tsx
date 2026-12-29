import { useState } from 'react'
import { useMediaQuery } from '../../shared/motion/useMediaQuery'
import { Alert } from '../../shared/ui/Alert'
import { cn } from '../../shared/ui/cn'
import { SegmentedFilter } from '../../shared/ui/SegmentedFilter'
import { useAdvance } from '../requisitions/api'
import { stageLabels } from '../requisitions/labels'
import type { Candidate, Requisition, Stage } from '../requisitions/types'
import { CandidateCard } from './CandidateCard'
import { DropZone } from './DropZone'
import { LastSeatDialog } from './LastSeatDialog'
import { canAdvance, lanes, nextStage } from './pipeline'
import { RejectDialog } from './RejectDialog'
import { RejectedList } from './RejectedList'
import { SeatsLane } from './SeatsLane'

export function CandidateBoard({
  requisition,
  canManage,
}: {
  requisition: Requisition
  canManage: boolean
}) {
  const { candidates, salaryMax, headcount, status } = requisition
  const stages: Stage[] = status === 'filled' ? ['hired'] : [...lanes, 'hired']
  const wide = useMediaQuery('(min-width: 80rem)')
  const advance = useAdvance()
  const [dragged, setDragged] = useState<Candidate | null>(null)
  const [rejecting, setRejecting] = useState<Candidate | null>(null)
  const [closing, setClosing] = useState<Candidate | null>(null)
  const [visible, setVisible] = useState<Stage>('applied')

  const inStage = (stage: Stage) => candidates.filter((candidate) => candidate.stage === stage)
  const hired = inStage('hired')
  const active = lanes.flatMap(inStage)

  const move = (candidate: Candidate) => {
    if (candidate.stage === 'offer' && hired.length + 1 >= headcount) setClosing(candidate)
    else advance.mutate(candidate.id)
  }

  const actions = canManage
    ? {
        movingId: advance.isPending ? advance.variables : undefined,
        onAdvance: move,
        onReject: setRejecting,
        onDrag: setDragged,
      }
    : undefined

  return (
    <section>
      {advance.error && (
        <div className="mb-4">
          <Alert>{advance.error.message}</Alert>
        </div>
      )}
      {!wide && stages.length > 1 && (
        <div className="-mx-4 mb-4 overflow-x-auto px-4">
          <SegmentedFilter
            label="Etapa"
            value={visible}
            options={stages.map((stage) => ({
              value: stage,
              label: stageLabels[stage],
              count: inStage(stage).length,
            }))}
            onChange={setVisible}
          />
        </div>
      )}
      <div className={cn('grid items-stretch gap-3', stages.length > 1 && 'xl:grid-cols-5')}>
        {(wide || stages.length === 1 ? stages : [visible]).map((stage) => {
          const accepts =
            !!dragged && nextStage(dragged.stage) === stage && canAdvance(dragged, salaryMax)
          return (
            <DropZone
              key={stage}
              label={stageLabels[stage]}
              accepts={accepts}
              dimmed={!!dragged && !accepts && dragged.stage !== stage}
              onDrop={() => dragged && move(dragged)}
              className={stage === 'hired' ? 'bg-accent-50' : 'bg-brand-50'}
            >
              {stage === 'hired' ? (
                <SeatsLane hired={hired} headcount={headcount} />
              ) : (
                <>
                  <h3 className="px-1 pb-3 font-bold">
                    {stageLabels[stage]}{' '}
                    <span className="font-normal">{inStage(stage).length}</span>
                  </h3>
                  <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
                    {inStage(stage).map((candidate) => (
                      <CandidateCard
                        key={candidate.id}
                        candidate={candidate}
                        salaryMax={salaryMax}
                        actions={actions}
                      />
                    ))}
                  </ul>
                </>
              )}
            </DropZone>
          )
        })}
      </div>
      <RejectedList candidates={inStage('rejected')} />
      {rejecting && <RejectDialog candidate={rejecting} onClose={() => setRejecting(null)} />}
      {closing && (
        <LastSeatDialog
          candidate={closing}
          remaining={active.length - 1}
          onConfirm={() => advance.mutate(closing.id)}
          onClose={() => setClosing(null)}
        />
      )}
    </section>
  )
}
