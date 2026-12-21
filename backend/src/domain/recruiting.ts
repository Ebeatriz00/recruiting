import { DomainError, ForbiddenError } from './errors.js'

export const STAGES = ['applied', 'screening', 'interview', 'offer', 'hired'] as const
export type Stage = (typeof STAGES)[number] | 'rejected'
export type RequisitionStatus = 'pending_approval' | 'open' | 'rejected' | 'filled'

export type Requisition = {
  status: RequisitionStatus
  headcount: number
  salaryMax: number
}

export type CostCenter = { approverId: string }

export type Candidate = { stage: Stage; expectedSalary: number }

export const isActive = (stage: Stage) => stage !== 'hired' && stage !== 'rejected'

export function decide(
  requisition: Requisition,
  costCenter: CostCenter,
  actor: { id: string; role: string },
  approve: boolean,
  note: string | undefined,
): RequisitionStatus {
  if (actor.role !== 'admin' && actor.id !== costCenter.approverId) {
    throw new ForbiddenError('Only the approver of this cost center can decide.')
  }
  if (requisition.status !== 'pending_approval') {
    throw new DomainError('The requisition was already decided.')
  }
  if (!approve && !note?.trim()) {
    throw new DomainError('A note is required to reject a requisition.')
  }
  return approve ? 'open' : 'rejected'
}

export function ensureAcceptsCandidates(requisition: Requisition) {
  if (requisition.status !== 'open') {
    throw new DomainError('Candidates can only be added to open requisitions.')
  }
}

export function nextStage(candidate: Candidate, requisition: Requisition, hired: number): Stage {
  ensureAcceptsCandidates(requisition)
  if (!isActive(candidate.stage)) {
    throw new DomainError('The candidate is no longer in the process.')
  }

  const next = STAGES[STAGES.indexOf(candidate.stage as (typeof STAGES)[number]) + 1]
  if (next === 'offer' && candidate.expectedSalary > requisition.salaryMax) {
    throw new DomainError(
      `The expected salary exceeds the approved maximum of ${requisition.salaryMax}.`,
    )
  }
  if (next === 'hired' && hired >= requisition.headcount) {
    throw new DomainError('All positions for this requisition are already filled.')
  }
  return next
}

export const isFilled = (requisition: Requisition, hired: number) => hired >= requisition.headcount

export function ensureCanReject(candidate: Candidate, reason: string) {
  if (!isActive(candidate.stage)) {
    throw new DomainError('The candidate is no longer in the process.')
  }
  if (!reason.trim()) {
    throw new DomainError('A reason is required.')
  }
}
