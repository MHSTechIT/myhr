import { FormEvent, useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { RESOURCES, type Field, type ResourceConfig } from '../data/resources'
import { api } from '../lib/api'
import Dialog from './Dialog'

type Row = Record<string, any>

function StatusBadge({ value }: { value: any }) {
  if (typeof value === 'boolean') {
    return <span className={'badge ' + (value ? 'bg-success' : 'bg-danger')}>{value ? 'Yes' : 'No'}</span>
  }
  const v = String(value ?? '').toLowerCase()
  let cls = 'bg-info'
  if (['active', 'approved', 'open', 'completed', 'paid'].includes(v)) cls = 'bg-success'
  else if (['pending', 'probation', 'draft', 'in progress'].includes(v)) cls = 'bg-warning'
  else if (['rejected', 'inactive', 'closed', 'offline'].includes(v)) cls = 'bg-danger'
  return <span className={'badge ' + cls}>{String(value ?? '—')}</span>
}

function cell(row: Row, key: string, badge?: boolean, index?: number) {
  if (key === 'sl') return (index ?? 0) + 1
  const val = row[key]
  if (badge) return <StatusBadge value={val} />
  if (typeof val === 'boolean') return val ? 'Yes' : 'No'
  return val === null || val === undefined || val === '' ? <span className="text-muted">—</span> : String(val)
}

export default function ResourcePage() {
  const { pathname } = useLocation()
  const cfg: ResourceConfig | undefined = RESOURCES[pathname]

  const [rows, setRows] = useState<Row[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [err, setErr] = useState('')

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Row | null>(null)
  const [form, setForm] = useState<Row>({})
  const [saving, setSaving] = useState(false)
  const [formErr, setFormErr] = useState('')
  const [optionData, setOptionData] = useState<Record<string, { id: number; label: string }[]>>({})
  const [confirmState, setConfirmState] = useState<{ message: string; onYes: () => void } | null>(null)
  const [alertMsg, setAlertMsg] = useState<string | null>(null)

  const load = useMemo(
    () => async (q: string) => {
      if (!cfg) return
      setLoading(true)
      setErr('')
      try {
        setRows(await api.list(cfg.api, q))
      } catch (e: any) {
        setErr(e.message)
      } finally {
        setLoading(false)
      }
    },
    [cfg]
  )

  useEffect(() => {
    if (!cfg) return
    const t = setTimeout(() => load(search), 250)
    return () => clearTimeout(t)
  }, [search, cfg, load])

  if (!cfg) {
    return (
      <div className="text-center text-muted py-5">
        <i className="bx bx-data" style={{ fontSize: '3rem' }} />
        <p className="mt-2 mb-0">This module isn't configured yet.</p>
      </div>
    )
  }

  const openAdd = async () => {
    const init: Row = {}
    cfg.fields.forEach((f) => (init[f.name] = f.type === 'multiselect' ? [] : f.type === 'checkbox' ? f.name === 'active' : ''))
    setForm(init)
    setEditing(null)
    setFormErr('')
    await loadOptions()
    setModalOpen(true)
  }

  const openEdit = async (row: Row) => {
    const init: Row = {}
    cfg.fields.forEach((f) => {
      if (f.type === 'multiselect') init[f.name] = (row[f.name] ?? []).map((x: any) => Number(x))
      else init[f.name] = row[f.name] ?? (f.type === 'checkbox' ? false : '')
    })
    setForm(init)
    setEditing(row)
    setFormErr('')
    await loadOptions()
    setModalOpen(true)
  }

  const loadOptions = async () => {
    const needed = cfg.fields.filter((f) => (f.type === 'select' || f.type === 'multiselect') && f.options && !optionData[f.options])
    if (!needed.length) return
    const entries = await Promise.all(
      needed.map(async (f) => [f.options!, await api.options(f.options!).catch(() => [])] as const)
    )
    setOptionData((prev) => ({ ...prev, ...Object.fromEntries(entries) }))
  }

  const save = async (e: FormEvent) => {
    e.preventDefault()
    setFormErr('')
    setSaving(true)
    try {
      if (editing) await api.update(cfg.api, editing.id, form)
      else await api.create(cfg.api, form)
      setModalOpen(false)
      await load(search)
    } catch (e: any) {
      setFormErr(e.message)
    } finally {
      setSaving(false)
    }
  }

  const del = (row: Row) => {
    setConfirmState({
      message: `Delete this ${cfg.title}? This action cannot be undone.`,
      onYes: async () => {
        setConfirmState(null)
        try {
          await api.remove(cfg.api, row.id)
          await load(search)
        } catch (e: any) {
          setAlertMsg(e.message)
        }
      },
    })
  }

  const setField = (f: Field, value: any) => setForm((prev) => ({ ...prev, [f.name]: value }))

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <h4 className="page-title mb-1">{cfg.title}</h4>
          <div className="breadcrumb-bar">{cfg.group} / {cfg.title}</div>
        </div>
        {!cfg.readOnly && (
          <button className="btn btn-primary" onClick={openAdd}>
            <i className="bx bx-plus me-1" /> Add {cfg.title}
          </button>
        )}
      </div>

      <div className="card">
        <div className="card-header bg-transparent d-flex flex-wrap gap-2 justify-content-between align-items-center">
          <div className="res-search">
            <i className="bx bx-search" />
            <input className="form-control" placeholder={`Search ${cfg.title}…`} value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <span className="text-muted" style={{ fontSize: '.82rem' }}>{rows.length} record(s)</span>
        </div>
        <div className="card-body">
          {err && <div className="alert alert-danger py-2">{err}</div>}
          <div className="table-responsive">
            <table className="table align-middle">
              <thead>
                <tr>
                  {cfg.columns.map((c) => <th key={c.key}>{c.label}</th>)}
                  {!cfg.readOnly && <th className="text-end">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={cfg.columns.length + 1} className="text-center py-4"><span className="spinner-border spinner-border-sm" /></td></tr>
                ) : rows.length === 0 ? (
                  <tr><td colSpan={cfg.columns.length + 1} className="text-center text-muted py-4">No records found.</td></tr>
                ) : (
                  rows.map((row, idx) => (
                    <tr key={row.id}>
                      {cfg.columns.map((c) => <td key={c.key}>{cell(row, c.key, c.badge, idx)}</td>)}
                      {!cfg.readOnly && (
                        <td className="text-end text-nowrap">
                          <button className="row-action" title="Edit" onClick={() => openEdit(row)}><i className="bx bx-edit-alt" /></button>
                          <button className="row-action danger" title="Delete" onClick={() => del(row)}><i className="bx bx-trash" /></button>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {modalOpen && (
        <div className="res-modal" onClick={() => !saving && setModalOpen(false)}>
          <form className="card res-modal-card" onClick={(e) => e.stopPropagation()} onSubmit={save}>
            <div className="card-header d-flex justify-content-between align-items-center bg-transparent">
              <h5 className="page-title mb-0">{editing ? 'Edit' : 'Add'} {cfg.title}</h5>
              <button type="button" className="icon-btn" onClick={() => setModalOpen(false)}><i className="bx bx-x" /></button>
            </div>
            <div className="card-body">
              {formErr && <div className="alert alert-danger py-2">{formErr}</div>}
              <div className="row g-3">
                {cfg.fields.map((f) => (
                  <div className={'col-' + (f.type === 'textarea' ? '12' : 'md-6')} key={f.name}>
                    <label className="form-label">{f.label}{f.required && <span className="text-danger"> *</span>}</label>
                    {f.type === 'textarea' ? (
                      <textarea className="form-control" rows={2} value={form[f.name] ?? ''} onChange={(e) => setField(f, e.target.value)} />
                    ) : f.type === 'checkbox' ? (
                      <div className="form-check form-switch">
                        <input className="form-check-input" type="checkbox" checked={!!form[f.name]} onChange={(e) => setField(f, e.target.checked)} />
                      </div>
                    ) : f.type === 'select' ? (
                      <select className="form-select" value={form[f.name] ?? ''} onChange={(e) => setField(f, e.target.value)} required={f.required}>
                        <option value="">— select —</option>
                        {f.choices
                          ? f.choices.map((c) => <option key={c} value={c}>{c}</option>)
                          : (optionData[f.options || ''] || []).map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
                      </select>
                    ) : f.type === 'multiselect' ? (
                      <div className="border rounded p-2" style={{ maxHeight: 180, overflowY: 'auto' }}>
                        {(optionData[f.options || ''] || []).length === 0 && <span className="text-muted small">No options</span>}
                        {(optionData[f.options || ''] || []).map((o) => {
                          const sel: number[] = Array.isArray(form[f.name]) ? form[f.name] : []
                          const checked = sel.includes(o.id)
                          return (
                            <div className="form-check" key={o.id}>
                              <input
                                className="form-check-input"
                                type="checkbox"
                                id={`${f.name}-${o.id}`}
                                checked={checked}
                                onChange={(e) =>
                                  setField(f, e.target.checked ? [...sel, o.id] : sel.filter((x) => x !== o.id))
                                }
                              />
                              <label className="form-check-label" htmlFor={`${f.name}-${o.id}`}>{o.label}</label>
                            </div>
                          )
                        })}
                      </div>
                    ) : (
                      <input
                        className="form-control"
                        type={f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text'}
                        value={form[f.name] ?? ''}
                        onChange={(e) => setField(f, e.target.value)}
                        required={f.required}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div className="card-footer bg-transparent d-flex justify-content-end gap-2">
              <button type="button" className="btn btn-outline-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
              <button className="btn btn-primary" disabled={saving}>
                {saving ? <><span className="spinner-border spinner-border-sm me-2" />Saving…</> : 'Save'}
              </button>
            </div>
          </form>
        </div>
      )}

      <Dialog
        open={!!confirmState}
        title="Delete"
        message={confirmState?.message || ''}
        icon="bx-trash"
        danger
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={() => confirmState?.onYes()}
        onClose={() => setConfirmState(null)}
      />
      <Dialog
        open={!!alertMsg}
        title="Notice"
        message={alertMsg || ''}
        icon="bx-error-circle"
        confirmText="OK"
        onConfirm={() => setAlertMsg(null)}
        onClose={() => setAlertMsg(null)}
      />
    </>
  )
}
