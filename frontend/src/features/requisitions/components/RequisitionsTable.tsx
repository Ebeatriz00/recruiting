import { useNavigate } from 'react-router'
import { formatMoney } from '../../../shared/format/format'
import { Table } from '../../../shared/ui/Table'
import type { RequisitionSummary } from '../types'
import { StatusBadge } from './StatusBadge'

export function RequisitionsTable({ rows, empty }: { rows: RequisitionSummary[]; empty?: string }) {
  const navigate = useNavigate()

  return (
    <Table
      rows={rows}
      rowKey={(r) => r.id}
      empty={empty}
      onRowClick={(r) => navigate(`/requisitions/${r.id}`)}
      columns={[
        { header: 'Código', cell: (r) => r.code },
        { header: 'Vacante', cell: (r) => r.title },
        { header: 'Centro de costo', cell: (r) => r.costCenter },
        { header: 'Puestos', align: 'right', cell: (r) => `${r.hired} / ${r.headcount}` },
        { header: 'En proceso', align: 'right', cell: (r) => r.activeCandidates },
        { header: 'Sueldo máximo', align: 'right', cell: (r) => formatMoney(r.salaryMax) },
        { header: 'Estado', cell: (r) => <StatusBadge status={r.status} /> },
      ]}
    />
  )
}
