import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import { PageHead, StatusBadge } from './ui'

const inr = (v: any) => (v == null || v === '' ? '—' : '₹' + Number(v).toLocaleString('en-IN'))

export default function MyPayslips() {
  const [rows, setRows] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => { api.selfGet('payslips').then(setRows).catch(() => {}).finally(() => setLoading(false)) }, [])

  return (
    <>
      <PageHead title="My Payslips" crumb="Operations / Payroll" />
      <div className="card"><div className="card-body">
        <div className="table-responsive">
          <table className="table table-sm align-middle mb-0">
            <thead><tr><th>Period</th><th>Basic</th><th>Allowances</th><th>Deductions</th><th>Net Pay</th><th>Status</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan={6} className="text-center py-3"><span className="spinner-border spinner-border-sm" /></td></tr>
                : rows.length ? rows.map((p) => (
                  <tr key={p.id}>
                    <td>{p.period}</td><td>{inr(p.basic)}</td><td>{inr(p.allowances)}</td>
                    <td>{inr(p.deductions)}</td><td className="fw-semibold">{inr(p.net)}</td><td><StatusBadge status={p.status} /></td>
                  </tr>
                )) : <tr><td colSpan={6} className="text-center text-muted py-3">No payslips available yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </div></div>
    </>
  )
}
