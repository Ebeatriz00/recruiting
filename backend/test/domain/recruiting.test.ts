import { describe, expect, it } from 'vitest'
import { DomainError, ForbiddenError } from '../../src/domain/errors.js'
import {
  decide,
  ensureCanReject,
  isFilled,
  nextStage,
  type Requisition,
} from '../../src/domain/recruiting.js'

const pending: Requisition = { status: 'pending_approval', headcount: 2, salaryMax: 5000 }
const open: Requisition = { ...pending, status: 'open' }
const center = { approverId: 'boss' }

describe('requisition approval', () => {
  it('lets the cost center approver or an admin decide', () => {
    expect(decide(pending, center, { id: 'boss', role: 'approver' }, true, undefined)).toBe('open')
    expect(decide(pending, center, { id: 'any', role: 'admin' }, false, 'Sin presupuesto')).toBe(
      'rejected',
    )
  })

  it('rejects other approvers, repeated decisions and rejections without a note', () => {
    expect(() =>
      decide(pending, center, { id: 'other', role: 'approver' }, true, undefined),
    ).toThrow(ForbiddenError)
    expect(() => decide(open, center, { id: 'boss', role: 'approver' }, true, undefined)).toThrow(
      DomainError,
    )
    expect(() => decide(pending, center, { id: 'boss', role: 'approver' }, false, ' ')).toThrow(
      DomainError,
    )
  })
})

describe('candidate pipeline', () => {
  it('advances one stage at a time', () => {
    expect(nextStage({ stage: 'applied', expectedSalary: 4000 }, open, 0)).toBe('screening')
    expect(nextStage({ stage: 'offer', expectedSalary: 4000 }, open, 1)).toBe('hired')
  })

  it('blocks offers above the approved salary', () => {
    expect(() => nextStage({ stage: 'interview', expectedSalary: 5001 }, open, 0)).toThrow(
      /máximo aprobado/,
    )
  })

  it('does not hire beyond the headcount or on closed requisitions', () => {
    expect(() => nextStage({ stage: 'offer', expectedSalary: 4000 }, open, 2)).toThrow(
      /ya están cubiertos/,
    )
    expect(() => nextStage({ stage: 'applied', expectedSalary: 4000 }, pending, 0)).toThrow(
      /no está abierta/,
    )
    expect(isFilled(open, 2)).toBe(true)
  })

  it('cannot move or reject candidates that left the process', () => {
    expect(() => nextStage({ stage: 'rejected', expectedSalary: 1 }, open, 0)).toThrow(/ya no está/)
    expect(() => ensureCanReject({ stage: 'hired', expectedSalary: 1 }, 'x')).toThrow(/ya no está/)
    expect(() => ensureCanReject({ stage: 'screening', expectedSalary: 1 }, ' ')).toThrow(/motivo/)
  })
})
