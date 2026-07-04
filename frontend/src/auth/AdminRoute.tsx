import { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from './AuthContext'

// Gates admin-only (master control) pages. Non-admins are bounced to the dashboard.
export default function AdminRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return null
  if (!user?.groups?.includes('admin')) return <Navigate to="/app/dashboard" replace />
  return <>{children}</>
}
