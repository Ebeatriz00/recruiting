import { Badge } from '../../../shared/ui/Badge'
import { statusLabels, statusTones } from '../labels'
import type { RequisitionStatus } from '../types'

export const StatusBadge = ({ status }: { status: RequisitionStatus }) => (
  <Badge tone={statusTones[status]}>{statusLabels[status]}</Badge>
)
