import { and, eq, ne, notInArray } from 'drizzle-orm'
import { NotFoundError } from '../domain/errors.js'
import {
  ensureAcceptsCandidates,
  ensureCanReject,
  isFilled,
  nextStage,
} from '../domain/recruiting.js'
import type { Database } from '../infrastructure/db/client.js'
import { candidates, requisitions, type Source } from '../infrastructure/db/schema.js'
import type { Deps } from './deps.js'

export type NewCandidate = {
  fullName: string
  email: string
  source: Source
  expectedSalary: number
}

const FILLED_REASON = 'The requisition was filled.'

type Transaction = Parameters<Parameters<Database['transaction']>[0]>[0]

async function lockRequisition(tx: Transaction, id: string) {
  const [requisition] = await tx
    .select()
    .from(requisitions)
    .where(eq(requisitions.id, id))
    .for('update')
  if (!requisition) throw new NotFoundError('Requisition')
  return requisition
}

async function findCandidate(tx: Transaction, id: string) {
  const candidate = await tx.query.candidates.findFirst({ where: eq(candidates.id, id) })
  if (!candidate) throw new NotFoundError('Candidate')
  return candidate
}

export async function addCandidate({ db, now }: Deps, requisitionId: string, input: NewCandidate) {
  return db.transaction(async (tx) => {
    ensureAcceptsCandidates(await lockRequisition(tx, requisitionId))
    const at = now()
    const [row] = await tx
      .insert(candidates)
      .values({
        ...input,
        email: input.email.toLowerCase(),
        requisitionId,
        stage: 'applied',
        appliedAt: at,
        stageChangedAt: at,
      })
      .returning()
    return row
  })
}

export async function advanceCandidate({ db, now }: Deps, id: string) {
  return db.transaction(async (tx) => {
    const candidate = await findCandidate(tx, id)
    const requisition = await lockRequisition(tx, candidate.requisitionId)
    const hired = await tx.$count(
      candidates,
      and(eq(candidates.requisitionId, requisition.id), eq(candidates.stage, 'hired')),
    )
    const stage = nextStage(candidate, requisition, hired)

    const [updated] = await tx
      .update(candidates)
      .set({ stage, stageChangedAt: now() })
      .where(eq(candidates.id, id))
      .returning()

    if (stage === 'hired' && isFilled(requisition, hired + 1)) {
      await tx
        .update(requisitions)
        .set({ status: 'filled' })
        .where(eq(requisitions.id, requisition.id))
      await tx
        .update(candidates)
        .set({ stage: 'rejected', rejectionReason: FILLED_REASON, stageChangedAt: now() })
        .where(
          and(
            eq(candidates.requisitionId, requisition.id),
            ne(candidates.id, id),
            notInArray(candidates.stage, ['hired', 'rejected']),
          ),
        )
    }

    return updated
  })
}

export async function rejectCandidate({ db, now }: Deps, id: string, reason: string) {
  return db.transaction(async (tx) => {
    const candidate = await findCandidate(tx, id)
    await lockRequisition(tx, candidate.requisitionId)
    ensureCanReject(candidate, reason)

    const [updated] = await tx
      .update(candidates)
      .set({ stage: 'rejected', rejectionReason: reason.trim(), stageChangedAt: now() })
      .where(eq(candidates.id, id))
      .returning()
    return updated
  })
}
