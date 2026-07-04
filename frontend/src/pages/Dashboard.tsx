import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { apiFetch } from '../lib/api'

interface DashData {
  stats: { totalEmployees: number; presentToday: number; onLeave: number; openPositions: number }
  byDepartment: { name: string; count: number }[]
  leaveRequests: { id: number; employee: string; type: string; status: string }[]
}

const STAT_META = [
  { key: 'totalEmployees', label: 'Total Employees', icon: 'bx-group', color: '#5B21B6' },
  { key: 'presentToday', label: 'Active Employees', icon: 'bx-user-check', color: '#059669' },
  { key: 'onLeave', label: 'On Leave Today', icon: 'bx-calendar-x', color: '#D97706' },
  { key: 'openPositions', label: 'Open Positions', icon: 'bx-briefcase', color: '#2563EB' },
] as const

export default function Dashboard() {
  const { user } = useAuth()
  const [data, setData] = useState<DashData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiFetch('/api/dashboard')
      .then((r) => r.json())
      .then((d) => setData(d))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const maxDept = Math.max(1, ...(data?.byDepartment.map((d) => d.count) || [1]))

  return (
    <>
      <div className="mb-4">
        <h4 className="page-title mb-1">Welcome back, {user?.name} 👋</h4>
        <div className="breadcrumb-bar">Dashboard / Overview</div>
      </div>

      {/* Stat cards */}
      <div className="row g-4 mb-4">
        {STAT_META.map((s) => (
          <div className="col-sm-6 col-xl-3" key={s.key}>
            <div className="card stat-card h-100">
              <div className="card-body d-flex align-items-center gap-3">
                <div className="stat-icon" style={{ background: s.color + '1a', color: s.color }}>
                  <i className={`bx ${s.icon}`} />
                </div>
                <div>
                  <h4>{loading ? '—' : data?.stats[s.key] ?? 0}</h4>
                  <small className="text-muted">{s.label}</small>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-4">
        {/* Department distribution */}
        <div className="col-lg-7">
          <div className="card h-100">
            <div className="card-body">
              <h6 className="page-title mb-3">Employees by Department</h6>
              {loading ? (
                <div className="text-center py-3"><span className="spinner-border spinner-border-sm" /></div>
              ) : (data?.byDepartment.length ? data.byDepartment : []).map((d) => (
                <div className="mb-3" key={d.name}>
                  <div className="d-flex justify-content-between mb-1">
                    <small>{d.name}</small>
                    <small className="fw-semibold">{d.count}</small>
                  </div>
                  <div className="progress" style={{ height: 8 }}>
                    <div className="progress-bar bg-primary" style={{ width: `${(d.count / maxDept) * 100}%` }} />
                  </div>
                </div>
              ))}
              {!loading && !data?.byDepartment.length && <div className="text-muted">No data.</div>}
            </div>
          </div>
        </div>

        {/* Recent leave requests */}
        <div className="col-lg-5">
          <div className="card h-100">
            <div className="card-body">
              <h6 className="page-title mb-3">Recent Leave Requests</h6>
              <div className="table-responsive">
                <table className="table table-sm align-middle mb-0">
                  <thead>
                    <tr><th>Employee</th><th>Type</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr><td colSpan={3} className="text-center py-3"><span className="spinner-border spinner-border-sm" /></td></tr>
                    ) : data?.leaveRequests.length ? (
                      data.leaveRequests.map((l) => (
                        <tr key={l.id}>
                          <td>{l.employee}</td>
                          <td>{l.type || '—'}</td>
                          <td><span className={'badge ' + (String(l.status).toLowerCase() === 'approved' ? 'bg-success' : String(l.status).toLowerCase() === 'rejected' ? 'bg-danger' : 'bg-warning')}>{l.status}</span></td>
                        </tr>
                      ))
                    ) : (
                      <tr><td colSpan={3} className="text-center text-muted py-3">No leave requests.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
