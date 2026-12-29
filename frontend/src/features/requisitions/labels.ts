import type { RequisitionStatus, Source, Stage } from './types'

export const statusLabels: Record<RequisitionStatus, string> = {
  pending_approval: 'Por aprobar',
  open: 'Abierta',
  filled: 'Cubierta',
  rejected: 'Rechazada',
}

export const stageLabels: Record<Stage, string> = {
  applied: 'Postulación',
  screening: 'Filtro',
  interview: 'Entrevista',
  offer: 'Oferta',
  hired: 'Contratación',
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
