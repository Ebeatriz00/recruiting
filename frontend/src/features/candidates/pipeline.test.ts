import { expect, it } from 'vitest'
import type { Candidate, Stage } from '../requisitions/types'
import { canAdvance, daysInStage, nextStage } from './pipeline'

const candidate = (stage: Stage, expectedSalary: number) =>
  ({ stage, expectedSalary, stageChangedAt: '2026-12-01T12:00:00Z' }) as Candidate

it.each([
  ['applied', 'screening'],
  ['offer', 'hired'],
  ['hired', undefined],
  ['rejected', undefined],
] as const)('goes from %s to %s', (stage, next) => {
  expect(nextStage(stage)).toBe(next)
})

it('stops at the offer when the salary exceeds the maximum', () => {
  expect(canAdvance(candidate('interview', 5000), 5000)).toBe(true)
  expect(canAdvance(candidate('interview', 5001), 5000)).toBe(false)
  expect(canAdvance(candidate('screening', 5001), 5000)).toBe(true)
})

it('counts whole days in the current stage', () => {
  expect(daysInStage(candidate('applied', 1), Date.parse('2026-12-04T11:00:00Z'))).toBe(2)
})
