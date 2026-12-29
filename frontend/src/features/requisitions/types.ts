export type RequisitionStatus = 'pending_approval' | 'open' | 'rejected' | 'filled'
export type Stage = 'applied' | 'screening' | 'interview' | 'offer' | 'hired' | 'rejected'
export type Source = 'referral' | 'job_board' | 'linkedin' | 'website'

export type RequisitionSummary = {
  id: string
  code: string
  title: string
  costCenter: string
  headcount: number
  salaryMax: number
  status: RequisitionStatus
  createdAt: string
  activeCandidates: number
  hired: number
}

export type Candidate = {
  id: string
  fullName: string
  email: string
  source: Source
  expectedSalary: number
  stage: Stage
  rejectionReason: string | null
  appliedAt: string
  stageChangedAt: string
}

export type Requisition = Omit<RequisitionSummary, 'costCenter' | 'activeCandidates'> & {
  justification: string
  decisionNote: string | null
  decidedAt: string | null
  costCenter: { id: string; name: string; approverId: string; approverName: string }
  requestedByName: string
  candidates: Candidate[]
}

export type CostCenter = { id: string; code: string; name: string; approver: { fullName: string } }

export type NewRequisition = {
  title: string
  costCenterId: string
  headcount: number
  salaryMax: number
  justification: string
}

export type NewCandidate = {
  fullName: string
  email: string
  source: Source
  expectedSalary: number
}
