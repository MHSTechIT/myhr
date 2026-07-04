import { ReactNode } from 'react'
import { useAuth } from '../auth/AuthContext'

// Render the admin/management view for admins, the self-service view for everyone else.
export default function EmployeeOrAdmin({ self, admin }: { self: ReactNode; admin: ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return null
  return <>{user?.groups?.includes('admin') ? admin : self}</>
}
