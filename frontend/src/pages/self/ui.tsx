// Small shared bits for the employee self-service pages.

export function StatusBadge({ status }: { status?: string }) {
  const s = String(status || '').toLowerCase()
  const cls =
    s === 'approved' || s === 'closed' || s === 'resolved' || s === 'paid' ? 'bg-success'
    : s === 'rejected' ? 'bg-danger'
    : s === 'open' || s === 'pending' || s === 'in progress' ? 'bg-warning'
    : 'bg-secondary'
  return <span className={'badge ' + cls}>{status || '—'}</span>
}

export function PageHead({ title, crumb }: { title: string; crumb: string }) {
  return (
    <div className="mb-4">
      <h4 className="page-title mb-1">{title}</h4>
      <div className="breadcrumb-bar">{crumb}</div>
    </div>
  )
}
