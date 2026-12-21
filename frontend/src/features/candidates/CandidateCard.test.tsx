import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import type { Candidate } from '../requisitions/types'
import { CandidateCard } from './CandidateCard'

const candidate: Candidate = {
  id: '1',
  fullName: 'Valeria Ríos',
  email: 'valeria@correo.demo',
  source: 'referral',
  expectedSalary: 4000,
  stage: 'interview',
  rejectionReason: null,
  appliedAt: '2026-12-01T15:00:00Z',
}

const renderCard = (props: Partial<Candidate>, canManage = true) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <CandidateCard candidate={{ ...candidate, ...props }} canManage={canManage} />
    </QueryClientProvider>,
  )

it.each([
  ['applied', 'Pasar a Filtro'],
  ['interview', 'Pasar a Oferta'],
  ['offer', 'Contratar'],
] as const)('labels the next step from %s', (stage, label) => {
  renderCard({ stage })

  expect(screen.getByRole('button', { name: label })).toBeTruthy()
})

it('hides actions when the user cannot manage candidates', () => {
  renderCard({}, false)

  expect(screen.queryByRole('button')).toBeNull()
})
