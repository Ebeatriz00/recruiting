import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { formatSoles } from '../../shared/format/format'
import { Alert } from '../../shared/ui/Alert'
import { Button } from '../../shared/ui/Button'
import { Select } from '../../shared/ui/Select'
import { TextField } from '../../shared/ui/TextField'
import { useAddCandidate } from '../requisitions/api'
import { sourceLabels, toOptions } from '../requisitions/labels'

const schema = z.object({
  fullName: z.string().trim().min(3, 'Mínimo 3 caracteres').max(120, 'Máximo 120 caracteres'),
  email: z.email('Correo inválido'),
  source: z.enum(['referral', 'job_board', 'linkedin', 'website']),
  expectedSalary: z
    .number({ error: 'Requerido' })
    .int('Sin decimales')
    .min(1, 'Requerido')
    .max(100_000, 'Máximo S/ 100,000'),
})

type Values = z.infer<typeof schema>

type CandidateFormProps = { requisitionId: string; salaryMax: number; onDone: () => void }

export function CandidateForm({ requisitionId, salaryMax, onDone }: CandidateFormProps) {
  const add = useAddCandidate(requisitionId)
  const { register, handleSubmit, formState } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { source: 'linkedin' },
    mode: 'onTouched',
  })
  const { errors } = formState

  return (
    <form
      noValidate
      className="flex flex-col gap-5"
      onSubmit={handleSubmit((values) => add.mutate(values, { onSuccess: onDone }))}
    >
      <TextField
        label="Nombre completo"
        error={errors.fullName?.message}
        {...register('fullName')}
      />
      <TextField label="Correo" type="email" error={errors.email?.message} {...register('email')} />
      <Select label="Fuente" options={toOptions(sourceLabels)} {...register('source')} />
      <div>
        <TextField
          label="Pretensión salarial (S/)"
          type="number"
          error={errors.expectedSalary?.message}
          {...register('expectedSalary', { valueAsNumber: true })}
        />
        <p className="mt-1.5 text-sm text-muted">
          El máximo aprobado para ofertar es {formatSoles(salaryMax)}.
        </p>
      </div>
      {add.error && <Alert>{add.error.message}</Alert>}
      <Button type="submit" className="min-h-12" loading={add.isPending}>
        Agregar postulante
      </Button>
    </form>
  )
}
