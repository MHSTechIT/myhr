import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { api } from '../lib/api'
import { RESOURCES } from '../data/resources'

type Emp = Record<string, any>

const fmt = (v: any) => (v === null || v === undefined || v === '' ? '—' : typeof v === 'boolean' ? (v ? 'Yes' : 'No') : String(v))

export default function Profile() {
  const { user } = useAuth()
  const [emp, setEmp] = useState<Emp | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    ;(async () => {
      if (!user) return
      try {
        // Self endpoint — scoped to the logged-in employee (works for non-admins too).
        const mine = await api.selfGet('profile')
        if (active) setEmp(mine)
      } catch {
        if (active) setEmp(null)
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [user])

  if (!user) return null

  // human-labelled fields, reusing the Employee module's column labels
  const fields = (RESOURCES['/app/operations/employee']?.columns || []).filter(
    (c) => c.key !== 'sl' && c.key !== 'status' && c.key !== 'emp_code'
  )

  return (
    <>
      <div className="mb-4">
        <h4 className="page-title mb-1">My Profile</h4>
        <div className="breadcrumb-bar">Account / Profile</div>
      </div>

      {/* header card */}
      <div className="card mb-4">
        <div className="card-body d-flex flex-wrap align-items-center gap-4">
          <img src={user.picture} alt="avatar" style={{ width: 92, height: 92, borderRadius: '50%' }} />
          <div>
            <h5 className="mb-1" style={{ color: 'var(--ca-heading)' }}>
              {emp ? `${emp.first_name || ''} ${emp.last_name || ''}`.trim() || user.name : user.name}
            </h5>
            <p className="text-muted mb-1">{emp?.designation_name || user.profile}</p>
            <p className="mb-0"><i className="bx bx-id-card me-1" /> Emp.ID: <strong>{emp?.emp_code || user.username}</strong></p>
            <p className="mb-0">
              <i className="bx bx-check-shield me-1" /> Status:{' '}
              {emp?.status ? <span className="badge bg-success">{emp.status}</span> : <span className="text-muted">—</span>}
              <span className="ms-2"><i className="bx bx-purchase-tag me-1" /> Roles: {user.roles.join(', ') || '—'}</span>
            </p>
          </div>
        </div>
      </div>

      {/* full details */}
      <div className="card">
        <div className="card-header bg-transparent">
          <h6 className="page-title mb-0">Employee Details</h6>
        </div>
        <div className="card-body">
          {loading ? (
            <div className="text-center py-4"><span className="spinner-border spinner-border-sm" /></div>
          ) : !emp ? (
            <div className="text-center text-muted py-4">
              <i className="bx bx-user-x" style={{ fontSize: '2.5rem' }} />
              <p className="mt-2 mb-0">No employee record is linked to <strong>{user.username}</strong>.</p>
              <p className="mb-0" style={{ fontSize: '.85rem' }}>Add an employee with this Emp.ID in Operations → Employee.</p>
            </div>
          ) : (
            <div className="row g-3">
              {fields.map((f) => (
                <div className="col-md-6 col-lg-4" key={f.key}>
                  <div className="profile-field">
                    <div className="profile-label">{f.label}</div>
                    <div className="profile-value">{fmt(emp[f.key])}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
