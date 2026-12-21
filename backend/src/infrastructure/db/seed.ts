import { hashPassword } from '../auth/password.js'
import type { Database } from './client.js'
import { candidates, costCenters, requisitions, users, type Role, type Source } from './schema.js'

export const DEMO_PASSWORD = 'Demo123!'

const DAY = 86_400_000

const people = [
  'Valeria Ríos',
  'Kevin Mendoza',
  'Andrea López',
  'Hugo Salazar',
  'Paola Gutiérrez',
  'Renato Silva',
  'Camila Torres',
  'Jorge Huamán',
  'Sofía Paredes',
  'Luis Quispe',
  'Daniela Rojas',
  'Martín Vargas',
  'Fiorella Castro',
  'Bruno Medina',
  'Gabriela Ramos',
  'Óscar Delgado',
  'Lucero Campos',
  'Iván Cárdenas',
]

const sources: Source[] = ['referral', 'job_board', 'linkedin', 'website']

const openings = [
  {
    title: 'Analista de datos',
    center: 3,
    headcount: 1,
    salaryMax: 6500,
    status: 'open',
    applicants: 6,
  },
  {
    title: 'Ejecutivo comercial',
    center: 1,
    headcount: 2,
    salaryMax: 4500,
    status: 'open',
    applicants: 7,
  },
  {
    title: 'Supervisor de almacén',
    center: 0,
    headcount: 1,
    salaryMax: 5000,
    status: 'open',
    applicants: 5,
  },
  {
    title: 'Asistente contable',
    center: 2,
    headcount: 1,
    salaryMax: 3200,
    status: 'pending_approval',
    applicants: 0,
  },
  {
    title: 'Desarrollador backend',
    center: 3,
    headcount: 1,
    salaryMax: 9000,
    status: 'pending_approval',
    applicants: 0,
  },
  {
    title: 'Practicante de marketing',
    center: 1,
    headcount: 1,
    salaryMax: 1500,
    status: 'rejected',
    applicants: 0,
  },
] as const

const stageCycle = [
  'applied',
  'screening',
  'interview',
  'applied',
  'offer',
  'screening',
  'rejected',
] as const

export async function seed(db: Database, now: Date) {
  if (await db.query.users.findFirst()) return

  const passwordHash = await hashPassword(DEMO_PASSWORD)
  const user = (email: string, fullName: string, role: Role) => ({
    email,
    fullName,
    role,
    passwordHash,
  })
  const [admin, pedro, lucia, rosa] = await db
    .insert(users)
    .values([
      user('admin@demo.com', 'Ana Torres', 'admin'),
      user('approver@demo.com', 'Pedro Salas', 'approver'),
      user('user@demo.com', 'Lucía Ramos', 'recruiter'),
      user('rosa@demo.com', 'Rosa Vega', 'approver'),
    ])
    .returning()

  const centers = await db
    .insert(costCenters)
    .values([
      { code: 'CC-100', name: 'Operaciones', approverId: pedro.id },
      { code: 'CC-200', name: 'Comercial', approverId: pedro.id },
      { code: 'CC-300', name: 'Finanzas', approverId: rosa.id },
      { code: 'CC-400', name: 'Tecnología', approverId: rosa.id },
    ])
    .returning()

  const created = await db
    .insert(requisitions)
    .values(
      openings.map((o, i) => ({
        title: o.title,
        costCenterId: centers[o.center].id,
        headcount: o.headcount,
        salaryMax: o.salaryMax,
        justification: 'Reemplazo y crecimiento del equipo según el plan anual.',
        status: o.status,
        requestedBy: lucia.id,
        createdAt: new Date(now.getTime() - (30 - i * 3) * DAY),
        ...(o.status !== 'pending_approval' && {
          decidedBy: o.status === 'rejected' ? admin.id : centers[o.center].approverId,
          decisionNote: o.status === 'rejected' ? 'Sin presupuesto este trimestre.' : null,
          decidedAt: new Date(now.getTime() - (28 - i * 3) * DAY),
        }),
      })),
    )
    .returning()

  let person = 0
  const applicants = openings.flatMap((o, i) =>
    Array.from({ length: o.applicants }, (_, j) => {
      const fullName = people[person++ % people.length]
      const appliedAt = new Date(now.getTime() - (20 - j) * DAY)
      const stage = stageCycle[j % stageCycle.length]
      return {
        requisitionId: created[i].id,
        fullName,
        email: `${fullName
          .normalize('NFD')
          .replace(/[^a-zA-Z ]/g, '')
          .toLowerCase()
          .replace(' ', '.')}@correo.demo`,
        source: sources[j % sources.length],
        expectedSalary: Math.round((o.salaryMax * (0.75 + (j % 4) * 0.1)) / 50) * 50,
        stage,
        rejectionReason: stage === 'rejected' ? 'Perfil no alineado a la vacante.' : null,
        appliedAt,
        stageChangedAt: new Date(appliedAt.getTime() + 2 * DAY),
      }
    }),
  )

  await db.insert(candidates).values(applicants)
}
