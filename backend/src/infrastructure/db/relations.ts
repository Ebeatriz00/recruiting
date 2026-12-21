import { relations } from 'drizzle-orm'
import { candidates, costCenters, requisitions, users } from './schema.js'

export const costCenterRelations = relations(costCenters, ({ one }) => ({
  approver: one(users, { fields: [costCenters.approverId], references: [users.id] }),
}))

export const requisitionRelations = relations(requisitions, ({ one, many }) => ({
  costCenter: one(costCenters, {
    fields: [requisitions.costCenterId],
    references: [costCenters.id],
  }),
  requester: one(users, { fields: [requisitions.requestedBy], references: [users.id] }),
  candidates: many(candidates),
}))

export const candidateRelations = relations(candidates, ({ one }) => ({
  requisition: one(requisitions, {
    fields: [candidates.requisitionId],
    references: [requisitions.id],
  }),
}))
