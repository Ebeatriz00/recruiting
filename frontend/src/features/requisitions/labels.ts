import type { RequisitionStatus, Source, Stage } from './types'

export const statusLabels: Record<RequisitionStatus, string> = {
  pending_approval: 'Por aprobar',
  open: 'Abierta',
  rejected: 'Rechazada',
  filled: 'Cubierta',
}

export const statusTones = {
  pending_approval: 'info',
  open: 'success',
  rejected: 'neutral',
  filled: 'neutral',
} as const

export const pipelineStages: Stage[] = ['applied', 'screening', 'interview', 'offer']

export const stageLabels: Record<Stage, string> = {
  applied: 'Postulación',
  screening: 'Filtro',
  interview: 'Entrevista',
  offer: 'Oferta',
  hired: 'Contratado',
  rejected: 'Descartado',
}

export const sourceLabels: Record<Source, string> = {
  referral: 'Referido',
  job_board: 'Bolsa de trabajo',
  linkedin: 'LinkedIn',
  website: 'Web',
}

export const toOptions = <T extends string>(labels: Record<T, string>) =>
  (Object.entries(labels) as Array<[T, string]>).map(([value, label]) => ({ value, label }))
