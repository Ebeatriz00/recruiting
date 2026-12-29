import type { Candidate } from '../requisitions/types'

export function RejectedList({ candidates }: { candidates: Candidate[] }) {
  if (candidates.length === 0) return null

  return (
    <details className="mt-6 rounded-panel bg-surface px-5 py-4">
      <summary className="font-bold">
        {candidates.length} {candidates.length === 1 ? 'descartado' : 'descartados'}
      </summary>
      <ul className="mt-3 divide-y divide-line">
        {candidates.map(({ id, fullName, rejectionReason }) => (
          <li key={id} className="grid gap-x-6 py-2.5 sm:grid-cols-[14rem_1fr]">
            <span className="font-semibold">{fullName}</span>
            <span className="text-muted">{rejectionReason}</span>
          </li>
        ))}
      </ul>
    </details>
  )
}
