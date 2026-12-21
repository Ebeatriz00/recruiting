import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createTestApp } from './testApp.js'

let ctx: Awaited<ReturnType<typeof createTestApp>>
let recruiter: string
let pedro: string
let rosa: string

beforeAll(async () => {
  ctx = await createTestApp(new Date('2026-12-01T15:00:00Z'))
  ;[recruiter, pedro, rosa] = await Promise.all(
    ['user@demo.com', 'approver@demo.com', 'rosa@demo.com'].map((email) => ctx.tokenFor(email)),
  )
})

afterAll(() => ctx.close())

const costCenter = async (name: string) => {
  const response = await ctx.api
    .get('/api/cost-centers')
    .set('Authorization', recruiter)
    .expect(200)
  return response.body.find((c: { name: string }) => c.name === name).id as string
}

const openRequisition = async (headcount = 1, salaryMax = 5000) => {
  const created = await ctx.api
    .post('/api/requisitions')
    .set('Authorization', recruiter)
    .send({
      title: 'Analista de compras',
      costCenterId: await costCenter('Operaciones'),
      headcount,
      salaryMax,
      justification: 'Nuevo puesto aprobado en el plan anual.',
    })
    .expect(201)
  await ctx.api
    .post(`/api/requisitions/${created.body.id}/decision`)
    .set('Authorization', pedro)
    .send({ approve: true })
    .expect(200)
  return created.body.id as string
}

const apply = (requisitionId: string, email: string, expectedSalary = 4000) =>
  ctx.api
    .post(`/api/requisitions/${requisitionId}/candidates`)
    .set('Authorization', recruiter)
    .send({ fullName: 'Postulante de prueba', email, source: 'linkedin', expectedSalary })

const advance = (id: string, times: number) =>
  Array.from({ length: times }).reduce<Promise<unknown>>(
    (previous) =>
      previous.then(() =>
        ctx.api.post(`/api/candidates/${id}/advance`).set('Authorization', recruiter).expect(200),
      ),
    Promise.resolve(),
  )

describe('requisition approval', () => {
  it('routes the approval to the cost center approver', async () => {
    const created = await ctx.api
      .post('/api/requisitions')
      .set('Authorization', recruiter)
      .send({
        title: 'Analista financiero',
        costCenterId: await costCenter('Finanzas'),
        headcount: 1,
        salaryMax: 7000,
        justification: 'Cobertura del cierre contable mensual.',
      })
      .expect(201)

    const pedroQueue = await ctx.api.get('/api/approvals').set('Authorization', pedro).expect(200)
    const rosaQueue = await ctx.api.get('/api/approvals').set('Authorization', rosa).expect(200)
    await ctx.api
      .post(`/api/requisitions/${created.body.id}/decision`)
      .set('Authorization', pedro)
      .send({ approve: true })
      .expect(403)
    await ctx.api
      .post(`/api/requisitions/${created.body.id}/decision`)
      .set('Authorization', rosa)
      .send({ approve: false })
      .expect(422)
    const rejected = await ctx.api
      .post(`/api/requisitions/${created.body.id}/decision`)
      .set('Authorization', rosa)
      .send({ approve: false, note: 'Se cubrirá internamente.' })
      .expect(200)

    expect(created.body).toMatchObject({
      status: 'pending_approval',
      code: expect.stringMatching(/^VAC-\d{4}$/),
    })
    expect(pedroQueue.body.map((r: { id: string }) => r.id)).not.toContain(created.body.id)
    expect(rosaQueue.body.map((r: { id: string }) => r.id)).toContain(created.body.id)
    expect(rejected.body.status).toBe('rejected')
    await apply(created.body.id, 'nadie@correo.demo').expect(422)
  })

  it('only recruiters create requisitions and validates the body', async () => {
    await ctx.api.post('/api/requisitions').set('Authorization', pedro).send({}).expect(403)
    const invalid = await ctx.api
      .post('/api/requisitions')
      .set('Authorization', recruiter)
      .send({ headcount: 0 })
      .expect(400)

    expect(invalid.body.errors).toHaveProperty('headcount')
  })
})

describe('candidate pipeline', () => {
  it('rejects duplicated applicants for the same requisition', async () => {
    const requisition = await openRequisition()
    await apply(requisition, 'repetido@correo.demo').expect(201)

    await apply(requisition, 'REPETIDO@correo.demo').expect(409)
  })

  it('blocks offers above the approved salary', async () => {
    const requisition = await openRequisition(1, 5000)
    const candidate = await apply(requisition, 'caro@correo.demo', 6000).expect(201)
    await advance(candidate.body.id, 2)

    const response = await ctx.api
      .post(`/api/candidates/${candidate.body.id}/advance`)
      .set('Authorization', recruiter)
      .expect(422)

    expect(response.body.detail).toContain('approved maximum')
  })

  it('fills the requisition on the last hire and closes the remaining candidates', async () => {
    const requisition = await openRequisition(1)
    const first = await apply(requisition, 'primera@correo.demo').expect(201)
    const second = await apply(requisition, 'segunda@correo.demo').expect(201)

    await advance(first.body.id, 4)
    const detail = await ctx.api
      .get(`/api/requisitions/${requisition}`)
      .set('Authorization', recruiter)
      .expect(200)

    expect(detail.body).toMatchObject({ status: 'filled', hired: 1 })
    expect(
      detail.body.candidates.find((c: { id: string }) => c.id === second.body.id),
    ).toMatchObject({
      stage: 'rejected',
      rejectionReason: 'The requisition was filled.',
    })
    await ctx.api
      .post(`/api/candidates/${second.body.id}/advance`)
      .set('Authorization', recruiter)
      .expect(422)
  })

  it('concurrent hires never exceed the headcount', async () => {
    const requisition = await openRequisition(1)
    const ids = await Promise.all(
      ['uno@correo.demo', 'dos@correo.demo'].map(
        async (email) => (await apply(requisition, email).expect(201)).body.id as string,
      ),
    )
    await Promise.all(ids.map((id) => advance(id, 3)))

    const results = await Promise.all(
      ids.map((id) =>
        ctx.api.post(`/api/candidates/${id}/advance`).set('Authorization', recruiter),
      ),
    )

    expect(results.map((r) => r.status).sort()).toEqual([200, 422])
  })

  it('rejecting needs a reason', async () => {
    const requisition = await openRequisition()
    const candidate = await apply(requisition, 'motivo@correo.demo').expect(201)

    await ctx.api
      .post(`/api/candidates/${candidate.body.id}/reject`)
      .set('Authorization', recruiter)
      .send({ reason: '' })
      .expect(400)
    const rejected = await ctx.api
      .post(`/api/candidates/${candidate.body.id}/reject`)
      .set('Authorization', recruiter)
      .send({ reason: 'No aceptó la modalidad' })
      .expect(200)

    expect(rejected.body.stage).toBe('rejected')
  })
})
