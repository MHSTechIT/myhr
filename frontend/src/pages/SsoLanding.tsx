import { useEffect, useState } from 'react'

const PORTAL_URL = import.meta.env.VITE_PORTAL_URL || 'http://localhost:5173'

// Receives the SSO token from the Portal (in the URL hash), exchanges it for an
// HRMS session, then enters the app.
export default function SsoLanding() {
  const [error, setError] = useState('')

  useEffect(() => {
    const hash = window.location.hash || ''
    const token = (hash.match(/token=([^&]+)/) || [])[1]
    const pathMatch = (hash.match(/path=([^&]+)/) || [])[1]
    const dest = pathMatch ? decodeURIComponent(pathMatch) : '/app/dashboard'
    if (!token) {
      setError('Missing sign-in token.')
      return
    }
    fetch('/auth/sso', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: decodeURIComponent(token) }),
    })
      .then(async (r) => {
        if (r.ok) {
          window.location.replace(dest.startsWith('/app') ? dest : '/app/dashboard')
        } else {
          const d = await r.json().catch(() => ({}))
          setError(d.error || 'Sign-in failed.')
        }
      })
      .catch(() => setError('Network error. Please try again.'))
  }, [])

  return (
    <div className="login-anim open">
      <div className="login-stage open">
        <div className="brand-mark" style={{ pointerEvents: 'none' }}>
          <img src="/img/favicon.png" alt="HRMS" />
        </div>
        <div className="glass-card" style={{ maxWidth: 380, textAlign: 'center' }}>
          {error ? (
            <>
              <div className="glass-error">{error}</div>
              <a href={`${PORTAL_URL}/login`} className="glass-btn d-block text-decoration-none" style={{ color: '#fff' }}>
                Back to sign in
              </a>
            </>
          ) : (
            <>
              <div className="spinner-border text-primary mb-3" />
              <div className="glass-sub">Signing you in to HRMS…</div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
