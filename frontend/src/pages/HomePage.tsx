import { Navigate } from 'react-router'
import { roles } from '../brand/brand'
import { useSession } from '../shared/auth/session'

export function HomePage() {
  const role = useSession()?.user.role
  return role && <Navigate to={roles[role].links[0].to} replace />
}
