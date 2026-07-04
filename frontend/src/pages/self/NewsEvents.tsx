import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import { PageHead } from './ui'

export default function NewsEvents() {
  const [rows, setRows] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => { api.selfGet('news').then(setRows).catch(() => {}).finally(() => setLoading(false)) }, [])

  return (
    <>
      <PageHead title="News & Events" crumb="Operations / News & Events" />
      {loading ? <div className="card"><div className="card-body text-center py-4"><span className="spinner-border spinner-border-sm" /></div></div>
        : rows.length ? (
          <div className="row g-3">
            {rows.map((n) => (
              <div className="col-md-6 col-xl-4" key={n.id}>
                <div className="card h-100"><div className="card-body">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <span className="badge bg-primary-subtle text-primary">{n.type || 'News'}</span>
                    <small className="text-muted">{n.event_date || ''}</small>
                  </div>
                  <h6 className="mb-2">{n.title}</h6>
                  <p className="text-muted mb-0" style={{ fontSize: '.85rem' }}>{n.body || ''}</p>
                </div></div>
              </div>
            ))}
          </div>
        ) : <div className="card"><div className="card-body text-center text-muted py-4">No news or events.</div></div>}
    </>
  )
}
