import { formatSoles } from '../../shared/format/format'
import type { Candidate } from '../requisitions/types'
import { excessOver } from './pipeline'

const SCALE = 1.25

export function SalaryGauge({ candidate, salaryMax }: { candidate: Candidate; salaryMax: number }) {
  const excess = excessOver(salaryMax, candidate)
  const percent = (amount: number) => `${Math.min(100, (amount / (salaryMax * SCALE)) * 100)}%`

  return (
    <div>
      <p className="flex justify-between gap-2 text-sm">
        <strong>{formatSoles(candidate.expectedSalary)}</strong>
        {excess > 0 && (
          <span className="font-semibold text-red-800">{formatSoles(excess)} de más</span>
        )}
      </p>
      <div aria-hidden className="relative mt-1.5 h-2 overflow-hidden rounded-full bg-line">
        <span
          className="absolute inset-y-0 left-0 bg-over"
          style={{ width: percent(candidate.expectedSalary) }}
        />
        <span
          className="absolute inset-y-0 left-0 bg-brand-500"
          style={{ width: percent(Math.min(candidate.expectedSalary, salaryMax)) }}
        />
        <span className="absolute inset-y-0 w-0.5 bg-ink" style={{ left: percent(salaryMax) }} />
      </div>
    </div>
  )
}
