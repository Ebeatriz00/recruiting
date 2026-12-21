import { Router } from 'express'
import { z } from 'zod'
import { addCandidate, advanceCandidate, rejectCandidate } from '../../application/candidates.js'
import type { Deps } from '../../application/deps.js'
import {
  createRequisition,
  decideRequisition,
  getRequisition,
  listCostCenters,
  listRequisitions,
} from '../../application/requisitions.js'
import { authenticate, currentUser, requireRole } from '../middleware/auth.js'
import { parse } from '../validation.js'

const idSchema = z.object({ id: z.uuid() })

const requisitionSchema = z.object({
  title: z.string().trim().min(3).max(120),
  costCenterId: z.uuid(),
  headcount: z.number().int().min(1).max(20),
  salaryMax: z.number().int().min(1025).max(100_000),
  justification: z.string().trim().min(10).max(1000),
})

const decisionSchema = z.object({
  approve: z.boolean(),
  note: z.string().trim().max(500).optional(),
})

const candidateSchema = z.object({
  fullName: z.string().trim().min(3).max(120),
  email: z.email(),
  source: z.enum(['referral', 'job_board', 'linkedin', 'website']),
  expectedSalary: z.number().int().min(1).max(100_000),
})

const rejectSchema = z.object({ reason: z.string().trim().min(3).max(300) })

const actor = (res: Parameters<typeof currentUser>[0]) => {
  const { sub, role } = currentUser(res)
  return { id: sub, role }
}

export function recruitingRoutes(deps: Deps) {
  const recruiters = requireRole('recruiter', 'admin')
  const approvers = requireRole('approver', 'admin')

  return Router()
    .use(authenticate(deps))
    .get('/cost-centers', async (_req, res) => {
      res.json(await listCostCenters(deps))
    })
    .get('/requisitions', async (_req, res) => {
      res.json(await listRequisitions(deps, {}))
    })
    .get('/approvals', approvers, async (_req, res) => {
      res.json(await listRequisitions(deps, { pendingFor: actor(res) }))
    })
    .get('/requisitions/:id', async (req, res) => {
      res.json(await getRequisition(deps, parse(idSchema, req.params).id))
    })
    .post('/requisitions', recruiters, async (req, res) => {
      res
        .status(201)
        .json(await createRequisition(deps, actor(res), parse(requisitionSchema, req.body)))
    })
    .post('/requisitions/:id/decision', approvers, async (req, res) => {
      const { id } = parse(idSchema, req.params)
      res.json(await decideRequisition(deps, actor(res), id, parse(decisionSchema, req.body)))
    })
    .post('/requisitions/:id/candidates', recruiters, async (req, res) => {
      const { id } = parse(idSchema, req.params)
      res.status(201).json(await addCandidate(deps, id, parse(candidateSchema, req.body)))
    })
    .post('/candidates/:id/advance', recruiters, async (req, res) => {
      res.json(await advanceCandidate(deps, parse(idSchema, req.params).id))
    })
    .post('/candidates/:id/reject', recruiters, async (req, res) => {
      const { id } = parse(idSchema, req.params)
      res.json(await rejectCandidate(deps, id, parse(rejectSchema, req.body).reason))
    })
}
