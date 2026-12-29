import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { http } from '../../shared/api/http'
import type {
  Candidate,
  CostCenter,
  NewCandidate,
  NewRequisition,
  Requisition,
  RequisitionSummary,
} from './types'

export const useRequisitions = () =>
  useQuery({
    queryKey: ['requisitions'],
    queryFn: () => http<RequisitionSummary[]>('/api/requisitions'),
  })

export const useApprovals = () =>
  useQuery({
    queryKey: ['requisitions', 'approvals'],
    queryFn: () => http<RequisitionSummary[]>('/api/approvals'),
  })

export const useRequisition = (id: string) =>
  useQuery({
    queryKey: ['requisitions', id],
    queryFn: () => http<Requisition>(`/api/requisitions/${id}`),
  })

export const useCostCenters = () =>
  useQuery({
    queryKey: ['cost-centers'],
    queryFn: () => http<CostCenter[]>('/api/cost-centers'),
    staleTime: Infinity,
  })

const useRequisitionMutation = <T, R>(mutationFn: (input: T) => Promise<R>, success: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    meta: { success },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['requisitions'] }),
  })
}

const post = <R>(path: string, body?: unknown) => http<R>(path, { method: 'POST', body })

export const useCreateRequisition = () =>
  useRequisitionMutation(
    (input: NewRequisition) => post<Requisition>('/api/requisitions', input),
    'Vacante enviada a aprobación',
  )

export const useDecide = (id: string) =>
  useRequisitionMutation(
    (input: { approve: boolean; note?: string }) =>
      post<Requisition>(`/api/requisitions/${id}/decision`, input),
    'Decisión registrada',
  )

export const useAddCandidate = (requisitionId: string) =>
  useRequisitionMutation(
    (input: NewCandidate) =>
      post<Candidate>(`/api/requisitions/${requisitionId}/candidates`, input),
    'Postulante agregado',
  )

export const useAdvance = () =>
  useRequisitionMutation(
    (id: string) => post<Candidate>(`/api/candidates/${id}/advance`),
    'Postulante movido',
  )

export const useRejectCandidate = () =>
  useRequisitionMutation(
    ({ id, reason }: { id: string; reason: string }) =>
      post<Candidate>(`/api/candidates/${id}/reject`, { reason }),
    'Postulante descartado',
  )
