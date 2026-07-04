import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import { PageHead, StatusBadge } from './ui'

export default function LeaveHistory() {
  const [rows, setRows] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => { api.selfGet('leaves').then(setRows).catch(() => {}).finally(() => setLoading(false)) }, [])

  return (
    <>
      <PageHead title="Leave History" crumb="Operations / Leave History" />
      <div className="card"><div className="card-body">
        <div className="table-responsive">
          <table className="table table-sm align-middle mb-0">
            <thead><tr><th>Type</th><th>From</th><th>To</th><th>Days</th><th>Reason</th><th>Status</th><th>Approver Note</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan={7} className="text-center py-3"><span className="spinner-border spinner-border-sm" /></td></tr>
                : rows.length ? rows.map((l) => (
                  <tr key={l.id}>
                    <td>{l.leave_type_name || '—'}</td><td>{l.from_date}</td><td>{l.to_date}</td><td>{l.days}</td>
                    <td className="text-muted">{l.reason || '—'}</td><td><StatusBadge status={l.status} /></td>
                    <td className="text-muted">{l.approver_note || '—'}</td>
                  </tr>
                )) : <tr><td colSpan={7} className="text-center text-muted py-3">No leave history.</td></tr>}
            </tbody>
          </table>
        </div>
      </div></div>
    </>
  )
}
