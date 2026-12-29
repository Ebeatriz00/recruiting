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
    throw new ForbiddenError('Solo decide el aprobador de este centro de costo.')
  }
  if (requisition.status !== 'pending_approval') {
    throw new DomainError('La vacante ya fue decidida.')
  }
  if (!approve && !note?.trim()) {
    throw new DomainError('Indica el motivo para rechazar la vacante.')
  }
  return approve ? 'open' : 'rejected'
}

export function ensureAcceptsCandidates(requisition: Requisition) {
  if (requisition.status !== 'open') {
    throw new DomainError('La vacante no está abierta.')
  }
}

export function nextStage(candidate: Candidate, requisition: Requisition, hired: number): Stage {
  ensureAcceptsCandidates(requisition)
  if (!isActive(candidate.stage)) {
    throw new DomainError('El postulante ya no está en el proceso.')
  }

  const next = STAGES[STAGES.indexOf(candidate.stage as (typeof STAGES)[number]) + 1]
  if (next === 'offer' && candidate.expectedSalary > requisition.salaryMax) {
    throw new DomainError(
      `La pretensión salarial supera el máximo aprobado de S/ ${requisition.salaryMax}.`,
    )
  }
  if (next === 'hired' && hired >= requisition.headcount) {
    throw new DomainError('Los puestos de esta vacante ya están cubiertos.')
  }
  return next
}

export const isFilled = (requisition: Requisition, hired: number) => hired >= requisition.headcount

export function ensureCanReject(candidate: Candidate, reason: string) {
  if (!isActive(candidate.stage)) {
    throw new DomainError('El postulante ya no está en el proceso.')
  }
  if (!reason.trim()) {
    throw new DomainError('Indica el motivo.')
  }
}
