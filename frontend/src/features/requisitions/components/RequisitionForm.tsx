import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { Alert } from '../../../shared/ui/Alert'
import { Button } from '../../../shared/ui/Button'
import { Select } from '../../../shared/ui/Select'
import { TextArea } from '../../../shared/ui/TextArea'
import { TextField } from '../../../shared/ui/TextField'
import { useCreateRequisition } from '../api'
import { requisitionSchema, type RequisitionValues } from '../requisitionSchema'
import type { CostCenter } from '../types'
import { RequisitionPreview } from './RequisitionPreview'

export function RequisitionForm({ costCenters }: { costCenters: CostCenter[] }) {
  const navigate = useNavigate()
  const create = useCreateRequisition()
  const { register, handleSubmit, formState, control } = useForm<RequisitionValues>({
    resolver: zodResolver(requisitionSchema),
    defaultValues: { title: '', headcount: 1, costCenterId: '', justification: '' },
    mode: 'onTouched',
  })
  const draft = useWatch({ control })
  const { errors } = formState

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_24rem] lg:gap-14">
      <form
        noValidate
        className="grid gap-5 sm:grid-cols-2"
        onSubmit={handleSubmit((values) =>
          create.mutate(values, { onSuccess: ({ id }) => navigate(`/vacancies/${id}`) }),
        )}
      >
        <TextField
          label="Puesto"
          className="sm:col-span-2"
          error={errors.title?.message}
          {...register('title')}
        />
        <Select
          label="Centro de costo"
          className="sm:col-span-2"
          error={errors.costCenterId?.message}
          options={[
            { value: '', label: 'Selecciona…' },
            ...costCenters.map(({ id, code, name }) => ({ value: id, label: `${name} (${code})` })),
          ]}
          {...register('costCenterId')}
        />
        <TextField
          label="Cantidad de puestos"
          type="number"
          min={1}
          max={20}
          error={errors.headcount?.message}
          {...register('headcount', { valueAsNumber: true })}
        />
        <TextField
          label="Sueldo máximo (S/)"
          type="number"
          error={errors.salaryMax?.message}
          {...register('salaryMax', { valueAsNumber: true })}
        />
        <TextArea
          label="Por qué se necesita"
          className="sm:col-span-2"
          error={errors.justification?.message}
          {...register('justification')}
        />
        <div className="flex flex-col gap-4 sm:col-span-2">
          {create.error && <Alert>{create.error.message}</Alert>}
          <Button type="submit" className="min-h-12 sm:self-start" loading={create.isPending}>
            Enviar a aprobación
          </Button>
        </div>
      </form>
      <RequisitionPreview
        title={draft.title}
        headcount={draft.headcount}
        salaryMax={draft.salaryMax}
        costCenter={costCenters.find(({ id }) => id === draft.costCenterId)}
      />
    </div>
  )
}
