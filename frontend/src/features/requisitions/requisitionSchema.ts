import { z } from 'zod'

const required = { error: 'Requerido' }

export const requisitionSchema = z.object({
  title: z.string().trim().min(3, 'Mínimo 3 caracteres').max(120, 'Máximo 120 caracteres'),
  costCenterId: z.uuid('Elige un centro de costo'),
  headcount: z.number(required).int('Sin decimales').min(1, 'Mínimo 1').max(20, 'Máximo 20'),
  salaryMax: z
    .number(required)
    .int('Sin decimales')
    .min(1025, 'No puede ser menor al sueldo mínimo')
    .max(100_000, 'Máximo S/ 100,000'),
  justification: z
    .string()
    .trim()
    .min(10, 'Explica el motivo en al menos 10 caracteres')
    .max(1000, 'Máximo 1000 caracteres'),
})

export type RequisitionValues = z.infer<typeof requisitionSchema>
