import { Armchair, Stamp, type LucideIcon } from 'lucide-react'
import type { Role } from '../shared/auth/types'

type RoleProfile = {
  label: string
  summary: string
  email: string
  links: Array<{ to: string; label: string; icon: LucideIcon }>
}

const vacancies = { to: '/vacancies', label: 'Vacantes', icon: Armchair }
const approvals = { to: '/approvals', label: 'Por aprobar', icon: Stamp }

export const brand = {
  name: 'Talento',
  headline: 'Cada vacante es una silla por ocupar',
  description:
    'Pide la vacante, consigue la aprobación de su centro de costo y acompaña a cada postulante hasta la contratación.',
}

export const roles: Record<Role, RoleProfile> = {
  recruiter: {
    label: 'Reclutamiento',
    summary: 'Pide vacantes y mueve a los postulantes',
    email: 'user@demo.com',
    links: [vacancies],
  },
  approver: {
    label: 'Aprobación',
    summary: 'Decide las vacantes de Finanzas y Tecnología',
    email: 'rosa@demo.com',
    links: [approvals, vacancies],
  },
  admin: {
    label: 'Administración',
    summary: 'Pide, aprueba y contrata',
    email: 'admin@demo.com',
    links: [vacancies, approvals],
  },
}
