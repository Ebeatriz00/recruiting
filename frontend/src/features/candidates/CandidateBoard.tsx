import { pipelineStages, stageLabels } from '../requisitions/labels'
import type { Candidate } from '../requisitions/types'
import { CandidateCard } from './CandidateCard'

function ClosedList({ title, candidates }: { title: string; candidates: Candidate[] }) {
  if (candidates.length === 0) return null
  return (
    <details className="text-sm">
      <summary className="cursor-pointer font-medium">
        {title} ({candidates.length})
      </summary>
      <ul className="mt-2 flex flex-col gap-1 text-slate-600">
        {candidates.map((c) => (
          <li key={c.id}>
            {c.fullName}
            {c.rejectionReason && <span className="text-slate-500"> · {c.rejectionReason}</span>}
          </li>
        ))}
      </ul>
    </details>
  )
}

export function CandidateBoard({
  candidates,
  canManage,
}: {
  candidates: Candidate[]
  canManage: boolean
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {pipelineStages.map((stage) => {
          const items = candidates.filter((c) => c.stage === stage)
          return (
            <section
              key={stage}
              aria-label={stageLabels[stage]}
              className="rounded-xl bg-slate-100 p-3"
            >
              <h3 className="mb-3 font-semibold">
                {stageLabels[stage]}{' '}
                <span className="text-sm font-normal text-slate-500">({items.length})</span>
              </h3>
              <ul className="flex flex-col gap-2">
                {items.map((candidate) => (
                  <CandidateCard key={candidate.id} candidate={candidate} canManage={canManage} />
                ))}
              </ul>
            </section>
          )
        })}
      </div>
      <ClosedList title="Contratados" candidates={candidates.filter((c) => c.stage === 'hired')} />
      <ClosedList
        title="Descartados"
        candidates={candidates.filter((c) => c.stage === 'rejected')}
      />
    </div>
  )
}
