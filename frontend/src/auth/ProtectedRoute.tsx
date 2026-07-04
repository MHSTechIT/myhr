import { ReactNode, useEffect } from 'react'
import { useAuth } from './AuthContext'

const PORTAL_URL = import.meta.env.VITE_PORTAL_URL || 'http://localhost:5173'

function FullScreenSpinner() {
  return (
    <div className="d-flex align-items-center justify-content-center" style={{ minHeight: '100vh' }}>
      <div className="spinner-border text-primary" role="status" aria-label="Loading" />
    </div>
  )
}

// No login screen in the HRMS app — unauthenticated users go back to the Portal.
export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, loading } = useAuth()

  useEffect(() => {
    if (!loading && !isAuthenticated) window.location.href = `${PORTAL_URL}/login`
  }, [loading, isAuthenticated])

  if (loading || !isAuthenticated) return <FullScreenSpinner />
  return <>{children}</>
}
