import { Armchair, Plus } from 'lucide-react'
import { useRequisitions } from '../features/requisitions/api'
import { statusLabels } from '../features/requisitions/labels'
import { useSession } from '../shared/auth/session'
import type { Command } from '../shared/command/filterCommands'

export const useCommands = (): Command[] => {
  const canCreate = useSession()?.user.role !== 'approver'
  const requisitions = useRequisitions()

  return [
    ...(canCreate
      ? [
          {
            id: 'new',
            label: 'Pedir una vacante',
            hint: 'Acción',
            icon: Plus,
            to: '/vacancies/new',
          },
        ]
      : []),
    ...(requisitions.data ?? []).map(({ id, code, title, status }) => ({
      id,
      label: `${title}, ${code}`,
      hint: statusLabels[status],
      icon: Armchair,
      to: `/vacancies/${id}`,
    })),
  ]
}
