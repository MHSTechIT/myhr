import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import { PageHead, StatusBadge } from './ui'

export default function MyTeam() {
  const [rows, setRows] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => { api.selfGet('team').then(setRows).catch(() => {}).finally(() => setLoading(false)) }, [])

  return (
    <>
      <PageHead title="My Team" crumb="Operations / My Team" />
      <div className="card"><div className="card-body">
        <div className="table-responsive">
          <table className="table table-sm align-middle mb-0">
            <thead><tr><th>Code</th><th>Name</th><th>Department</th><th>Designation</th><th>Mobile</th><th>Email</th><th>Status</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan={7} className="text-center py-3"><span className="spinner-border spinner-border-sm" /></td></tr>
                : rows.length ? rows.map((e) => (
                  <tr key={e.id}>
                    <td>{e.emp_code}</td>
                    <td>{`${e.first_name || ''} ${e.last_name || ''}`.trim()}</td>
                    <td>{e.department_name || '—'}</td><td>{e.designation_name || '—'}</td>
                    <td>{e.personal_mobile || '—'}</td><td>{e.mhs_email || '—'}</td>
                    <td><StatusBadge status={e.status} /></td>
                  </tr>
                )) : <tr><td colSpan={7} className="text-center text-muted py-3">No team members report to you.</td></tr>}
            </tbody>
          </table>
        </div>
      </div></div>
    </>
  )
}
