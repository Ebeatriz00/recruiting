import type { Candidate, Stage } from '../requisitions/types'

export const lanes = ['applied', 'screening', 'interview', 'offer'] as const satisfies Stage[]

const path: Stage[] = [...lanes, 'hired']

export const nextStage = (stage: Stage): Stage | undefined =>
  path.includes(stage) ? path[path.indexOf(stage) + 1] : undefined

export const excessOver = (salaryMax: number, { expectedSalary }: Candidate) =>
  Math.max(0, expectedSalary - salaryMax)

export const canAdvance = (candidate: Candidate, salaryMax: number) => {
  const next = nextStage(candidate.stage)
  return next !== undefined && !(next === 'offer' && excessOver(salaryMax, candidate) > 0)
}

const DAY_MS = 86_400_000

export const daysInStage = ({ stageChangedAt }: Candidate, now = Date.now()) =>
  Math.max(0, Math.floor((now - Date.parse(stageChangedAt)) / DAY_MS))
