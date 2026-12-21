export type Role = 'admin' | 'approver' | 'recruiter'

export type User = {
  id: string
  email: string
  fullName: string
  role: Role
}

export type Session = {
  accessToken: string
  expiresAt: string
  user: User
}
