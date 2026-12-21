import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { z } from 'zod'
import { Alert } from '../../../shared/ui/Alert'
import { Button } from '../../../shared/ui/Button'
import { Select } from '../../../shared/ui/Select'
import { TextArea } from '../../../shared/ui/TextArea'
import { TextField } from '../../../shared/ui/TextField'
import { useCostCenters, useCreateRequisition } from '../api'

const schema = z.object({
  title: z.string().trim().min(3, 'Mínimo 3 caracteres').max(120),
  costCenterId: z.uuid('Elige un centro de costo'),
  headcount: z.number({ error: 'Requerido' }).int().min(1, 'Mínimo 1').max(20, 'Máximo 20'),
  salaryMax: z
    .number({ error: 'Requerido' })
    .int('Sin decimales')
    .min(1025, 'No puede ser menor al sueldo mínimo'),
  justification: z.string().trim().min(10, 'Explica el motivo (mínimo 10 caracteres)').max(1000),
})

type Values = z.infer<typeof schema>

export function NewRequisitionForm() {
  const navigate = useNavigate()
  const costCenters = useCostCenters()
  const create = useCreateRequisition()
  const { register, handleSubmit, formState } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { headcount: 1, costCenterId: '' },
  })
  const { errors } = formState

  return (
    <form
      noValidate
      className="flex flex-col gap-3"
      onSubmit={handleSubmit((values) =>
        create.mutate(values, {
          onSuccess: (requisition) => navigate(`/requisitions/${requisition.id}`),
        }),
      )}
    >
      <TextField label="Puesto" error={errors.title?.message} {...register('title')} />
      <Select
        label="Centro de costo"
        error={errors.costCenterId?.message}
        options={[
          { value: '', label: 'Selecciona…' },
          ...(costCenters.data ?? []).map((c) => ({
            value: c.id,
            label: `${c.code} · ${c.name} (aprueba ${c.approver.fullName})`,
          })),
        ]}
        {...register('costCenterId')}
      />
      <div className="grid grid-cols-2 gap-3">
        <TextField
          label="Puestos"
          type="number"
          error={errors.headcount?.message}
          {...register('headcount', { valueAsNumber: true })}
        />
        <TextField
          label="Sueldo máximo (S/)"
          type="number"
          error={errors.salaryMax?.message}
          {...register('salaryMax', { valueAsNumber: true })}
        />
      </div>
      <TextArea
        label="Justificación"
        error={errors.justification?.message}
        {...register('justification')}
      />
      {create.error && <Alert>{create.error.message}</Alert>}
      <Button type="submit" className="self-end" loading={create.isPending}>
        Enviar a aprobación
      </Button>
    </form>
  )
}
