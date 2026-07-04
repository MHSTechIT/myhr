import { FormEvent, useEffect, useState } from 'react'
import { api } from '../../lib/api'
import { StatusBadge } from './ui'

interface Balance { id: number; name: string; allowed: number; used: number; remaining: number }
interface Leave { id: number; leave_type_name: string; from_date: string; to_date: string; days: number; reason: string; status: string }

export default function MyLeave() {
  const [balance, setBalance] = useState<Balance[]>([])
  const [leaves, setLeaves] = useState<Leave[]>([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ leave_type_id: '', from_date: '', to_date: '', reason: '' })
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')

  const load = () => {
    Promise.all([api.selfGet('leave-balance'), api.selfGet('leaves')])
      .then(([b, l]) => { setBalance(b); setLeaves(l) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setErr(''); setMsg('')
    if (!form.leave_type_id || !form.from_date || !form.to_date) return setErr('Pick a leave type and the dates.')
    if (form.to_date < form.from_date) return setErr('"To" date cannot be before "From" date.')
    setBusy(true)
    try {
      await api.selfPost('leaves', form)
      setMsg('Leave request submitted.')
      setForm({ leave_type_id: '', from_date: '', to_date: '', reason: '' })
      load()
    } catch (e: any) { setErr(e.message || 'Could not submit.') }
    finally { setBusy(false) }
  }

  return (
    <>
      <div className="mb-4">
        <h4 className="page-title mb-1">My Leave</h4>
        <div className="breadcrumb-bar">Operations / My Leave</div>
      </div>

      {/* Balance cards */}
      <div className="row g-3 mb-4">
        {loading ? <div className="col"><span className="spinner-border spinner-border-sm" /></div>
          : balance.length ? balance.map((b) => (
            <div className="col-sm-6 col-xl-3" key={b.id}>
              <div className="card stat-card h-100"><div className="card-body">
                <small className="text-muted d-block">{b.name}</small>
                <h4 className="mb-0">{b.remaining}<small className="text-muted" style={{ fontSize: '.7rem' }}> / {b.allowed} left</small></h4>
                <small className="text-muted">{b.used} used</small>
              </div></div>
            </div>
          )) : <div className="col"><div className="text-muted">No leave types configured.</div></div>}
      </div>

      <div className="row g-4">
        {/* Apply form */}
        <div className="col-lg-4">
          <div className="card h-100"><div className="card-body">
            <h6 className="page-title mb-3">Apply for Leave</h6>
            {err && <div className="alert alert-danger py-2">{err}</div>}
            {msg && <div className="alert alert-success py-2">{msg}</div>}
            <form onSubmit={submit}>
              <label className="form-label small">Leave Type</label>
              <select className="form-select mb-2" value={form.leave_type_id} onChange={(e) => setForm({ ...form, leave_type_id: e.target.value })}>
                <option value="">Select…</option>
                {balance.map((b) => <option key={b.id} value={b.id}>{b.name} ({b.remaining} left)</option>)}
              </select>
              <label className="form-label small">From</label>
              <input type="date" className="form-control mb-2" value={form.from_date} onChange={(e) => setForm({ ...form, from_date: e.target.value })} />
              <label className="form-label small">To</label>
              <input type="date" className="form-control mb-2" value={form.to_date} onChange={(e) => setForm({ ...form, to_date: e.target.value })} />
              <label className="form-label small">Reason</label>
              <textarea className="form-control mb-3" rows={2} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
              <button className="btn btn-primary w-100" disabled={busy}>
                {busy ? <><span className="spinner-border spinner-border-sm me-2" />Submitting…</> : 'Submit Request'}
              </button>
            </form>
          </div></div>
        </div>

        {/* My requests */}
        <div className="col-lg-8">
          <div className="card h-100"><div className="card-body">
            <h6 className="page-title mb-3">My Requests</h6>
            <div className="table-responsive">
              <table className="table table-sm align-middle mb-0">
                <thead><tr><th>Type</th><th>From</th><th>To</th><th>Days</th><th>Reason</th><th>Status</th></tr></thead>
                <tbody>
                  {loading ? <tr><td colSpan={6} className="text-center py-3"><span className="spinner-border spinner-border-sm" /></td></tr>
                    : leaves.length ? leaves.map((l) => (
                      <tr key={l.id}>
                        <td>{l.leave_type_name || '—'}</td><td>{l.from_date}</td><td>{l.to_date}</td><td>{l.days}</td>
                        <td className="text-muted">{l.reason || '—'}</td><td><StatusBadge status={l.status} /></td>
                      </tr>
                    )) : <tr><td colSpan={6} className="text-center text-muted py-3">No leave requests yet.</td></tr>}
                </tbody>
              </table>
            </div>
          </div></div>
        </div>
      </div>
    </>
  )
}
