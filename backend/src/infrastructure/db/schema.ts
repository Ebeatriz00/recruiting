import {
  index,
  integer,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core'

export const roleEnum = pgEnum('role', ['admin', 'approver', 'recruiter'])
export const requisitionStatusEnum = pgEnum('requisition_status', [
  'pending_approval',
  'open',
  'rejected',
  'filled',
])
export const stageEnum = pgEnum('stage', [
  'applied',
  'screening',
  'interview',
  'offer',
  'hired',
  'rejected',
])
export const sourceEnum = pgEnum('source', ['referral', 'job_board', 'linkedin', 'website'])

export const users = pgTable('users', {
  id: uuid().primaryKey().defaultRandom(),
  email: text().notNull().unique(),
  fullName: text().notNull(),
  role: roleEnum().notNull(),
  passwordHash: text().notNull(),
})

export const costCenters = pgTable('cost_centers', {
  id: uuid().primaryKey().defaultRandom(),
  code: text().notNull().unique(),
  name: text().notNull(),
  approverId: uuid()
    .notNull()
    .references(() => users.id),
})

export const requisitions = pgTable(
  'requisitions',
  {
    id: uuid().primaryKey().defaultRandom(),
    number: serial().notNull().unique(),
    title: text().notNull(),
    costCenterId: uuid()
      .notNull()
      .references(() => costCenters.id),
    headcount: integer().notNull(),
    salaryMax: integer().notNull(),
    justification: text().notNull(),
    status: requisitionStatusEnum().notNull(),
    requestedBy: uuid()
      .notNull()
      .references(() => users.id),
    decidedBy: uuid().references(() => users.id),
    decisionNote: text(),
    createdAt: timestamp({ withTimezone: true }).notNull(),
    decidedAt: timestamp({ withTimezone: true }),
  },
  (table) => [index().on(table.status, table.costCenterId)],
)

export const candidates = pgTable(
  'candidates',
  {
    id: uuid().primaryKey().defaultRandom(),
    requisitionId: uuid()
      .notNull()
      .references(() => requisitions.id),
    fullName: text().notNull(),
    email: text().notNull(),
    source: sourceEnum().notNull(),
    expectedSalary: integer().notNull(),
    stage: stageEnum().notNull(),
    rejectionReason: text(),
    appliedAt: timestamp({ withTimezone: true }).notNull(),
    stageChangedAt: timestamp({ withTimezone: true }).notNull(),
  },
  (table) => [
    uniqueIndex().on(table.requisitionId, table.email),
    index().on(table.requisitionId, table.stage),
  ],
)

export type Role = (typeof roleEnum.enumValues)[number]
export type Source = (typeof sourceEnum.enumValues)[number]
