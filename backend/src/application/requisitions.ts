import { and, asc, desc, eq, sql } from 'drizzle-orm'
import { decide } from '../domain/recruiting.js'
import { ConflictError, NotFoundError } from '../domain/errors.js'
import type { TokenClaims } from '../infrastructure/auth/tokens.js'
import { candidates, costCenters, requisitions } from '../infrastructure/db/schema.js'
import type { Deps } from './deps.js'

export type Actor = { id: string; role: TokenClaims['role'] }

export type NewRequisition = {
  title: string
  costCenterId: string
  headcount: number
  salaryMax: number
  justification: string
}

export const formatCode = (number: number) => `VAC-${String(number).padStart(4, '0')}`

export const listCostCenters = ({ db }: Deps) =>
  db.query.costCenters.findMany({
    with: { approver: { columns: { fullName: true } } },
    orderBy: asc(costCenters.code),
  })

const approvedBy = (actor: Actor) =>
  actor.role === 'admin' ? undefined : eq(costCenters.approverId, actor.id)

export async function listRequisitions({ db }: Deps, { pendingFor }: { pendingFor?: Actor }) {
  const stats = db
    .select({
      requisitionId: candidates.requisitionId,
      active:
        sql<number>`count(*) filter (where ${candidates.stage} not in ('hired', 'rejected'))`.as(
          'active',
        ),
      hired: sql<number>`count(*) filter (where ${candidates.stage} = 'hired')`.as('hired'),
    })
    .from(candidates)
    .groupBy(candidates.requisitionId)
    .as('stats')

  const rows = await db
    .select({
      id: requisitions.id,
      number: requisitions.number,
      title: requisitions.title,
      costCenter: costCenters.name,
      headcount: requisitions.headcount,
      salaryMax: requisitions.salaryMax,
      status: requisitions.status,
      createdAt: requisitions.createdAt,
      activeCandidates: sql<number>`coalesce(${stats.active}, 0)`.mapWith(Number),
      hired: sql<number>`coalesce(${stats.hired}, 0)`.mapWith(Number),
    })
    .from(requisitions)
    .innerJoin(costCenters, eq(costCenters.id, requisitions.costCenterId))
    .leftJoin(stats, eq(stats.requisitionId, requisitions.id))
    .where(pendingFor && and(eq(requisitions.status, 'pending_approval'), approvedBy(pendingFor)))
    .orderBy(desc(requisitions.number))

  return rows.map(({ number, ...r }) => ({ ...r, code: formatCode(number) }))
}

export async function getRequisition({ db }: Deps, id: string) {
  const requisition = await db.query.requisitions.findFirst({
    where: eq(requisitions.id, id),
    with: {
      costCenter: { with: { approver: { columns: { fullName: true } } } },
      requester: { columns: { fullName: true } },
      candidates: { orderBy: asc(candidates.appliedAt) },
    },
  })
  if (!requisition) throw new NotFoundError('Requisition')

  const { number, costCenter, requester, ...rest } = requisition
  return {
    ...rest,
    code: formatCode(number),
    costCenter: {
      id: costCenter.id,
      name: costCenter.name,
      approverId: costCenter.approverId,
      approverName: costCenter.approver.fullName,
    },
    requestedByName: requester.fullName,
    hired: requisition.candidates.filter((c) => c.stage === 'hired').length,
  }
}

export async function createRequisition(deps: Deps, actor: Actor, input: NewRequisition) {
  const costCenter = await deps.db.query.costCenters.findFirst({
    where: eq(costCenters.id, input.costCenterId),
  })
  if (!costCenter) throw new NotFoundError('Cost center')

  const [row] = await deps.db
    .insert(requisitions)
    .values({ ...input, status: 'pending_approval', requestedBy: actor.id, createdAt: deps.now() })
    .returning({ id: requisitions.id })
  return getRequisition(deps, row.id)
}

export async function decideRequisition(
  deps: Deps,
  actor: Actor,
  id: string,
  input: { approve: boolean; note?: string },
) {
  const requisition = await deps.db.query.requisitions.findFirst({
    where: eq(requisitions.id, id),
    with: { costCenter: true },
  })
  if (!requisition) throw new NotFoundError('Requisition')

  const status = decide(requisition, requisition.costCenter, actor, input.approve, input.note)
  const [updated] = await deps.db
    .update(requisitions)
    .set({
      status,
      decidedBy: actor.id,
      decisionNote: input.note?.trim() || null,
      decidedAt: deps.now(),
    })
    .where(and(eq(requisitions.id, id), eq(requisitions.status, 'pending_approval')))
    .returning({ id: requisitions.id })
  if (!updated) throw new ConflictError('The requisition was decided by someone else.')

  return getRequisition(deps, id)
}
