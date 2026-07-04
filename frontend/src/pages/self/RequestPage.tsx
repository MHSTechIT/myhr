import { FormEvent, useEffect, useState } from 'react'
import { api } from '../../lib/api'
import { PageHead, StatusBadge } from './ui'

export interface RequestField {
  name: string
  label: string
  type?: 'text' | 'textarea' | 'select'
  choices?: string[]
  required?: boolean
}
export interface RequestCol { key: string; label: string; badge?: boolean }

interface Props {
  title: string
  crumb: string
  endpoint: string // self path, e.g. 'grievances'
  submitLabel: string
  formTitle: string
  fields: RequestField[]
  columns: RequestCol[]
  fixed?: Record<string, any> // values merged into every submission (e.g. category)
}

export default function RequestPage({ title, crumb, endpoint, submitLabel, formTitle, fields, columns, fixed }: Props) {
  const [rows, setRows] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')

  const load = () => { api.selfGet(endpoint).then(setRows).catch(() => {}).finally(() => setLoading(false)) }
  useEffect(load, [endpoint])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setErr(''); setMsg('')
    for (const f of fields) if (f.required && !form[f.name]?.trim()) return setErr(`${f.label} is required.`)
    setBusy(true)
    try {
      await api.selfPost(endpoint, { ...form, ...(fixed || {}) })
      setMsg('Submitted successfully.')
      setForm({})
      load()
    } catch (e: any) { setErr(e.message || 'Could not submit.') }
    finally { setBusy(false) }
  }

  return (
    <>
      <PageHead title={title} crumb={crumb} />
      <div className="row g-4">
        <div className="col-lg-4">
          <div className="card h-100"><div className="card-body">
            <h6 className="page-title mb-3">{formTitle}</h6>
            {err && <div className="alert alert-danger py-2">{err}</div>}
            {msg && <div className="alert alert-success py-2">{msg}</div>}
            <form onSubmit={submit}>
              {fields.map((f) => (
                <div key={f.name} className="mb-2">
                  <label className="form-label small">{f.label}{f.required && ' *'}</label>
                  {f.type === 'textarea' ? (
                    <textarea className="form-control" rows={3} value={form[f.name] || ''} onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} />
                  ) : f.type === 'select' ? (
                    <select className="form-select" value={form[f.name] || ''} onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}>
                      <option value="">Select…</option>
                      {f.choices?.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  ) : (
                    <input className="form-control" value={form[f.name] || ''} onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} />
                  )}
                </div>
              ))}
              <button className="btn btn-primary w-100 mt-2" disabled={busy}>
                {busy ? <><span className="spinner-border spinner-border-sm me-2" />Submitting…</> : submitLabel}
              </button>
            </form>
          </div></div>
        </div>

        <div className="col-lg-8">
          <div className="card h-100"><div className="card-body">
            <h6 className="page-title mb-3">My Submissions</h6>
            <div className="table-responsive">
              <table className="table table-sm align-middle mb-0">
                <thead><tr>{columns.map((c) => <th key={c.key}>{c.label}</th>)}</tr></thead>
                <tbody>
                  {loading ? <tr><td colSpan={columns.length} className="text-center py-3"><span className="spinner-border spinner-border-sm" /></td></tr>
                    : rows.length ? rows.map((r) => (
                      <tr key={r.id}>
                        {columns.map((c) => <td key={c.key}>{c.badge ? <StatusBadge status={r[c.key]} /> : (r[c.key] ?? '—')}</td>)}
                      </tr>
                    )) : <tr><td colSpan={columns.length} className="text-center text-muted py-3">Nothing submitted yet.</td></tr>}
                </tbody>
              </table>
            </div>
          </div></div>
        </div>
      </div>
    </>
  )
}
