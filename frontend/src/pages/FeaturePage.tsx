import { useLocation } from 'react-router-dom'
import { MENU } from '../data/menu'

function resolve(pathname: string): { title: string; group: string } {
  for (const g of MENU) {
    if (g.path === pathname) return { title: g.label, group: g.heading || 'HRMS' }
    const leaf = g.children?.find((c) => c.path === pathname)
    if (leaf) return { title: leaf.label, group: g.label }
  }
  return { title: 'Page', group: 'HRMS' }
}

// Placeholder for menu leaves that don't yet have a dedicated screen.
export default function FeaturePage() {
  const { pathname } = useLocation()
  const { title, group } = resolve(pathname)

  return (
    <>
      <div className="mb-4">
        <h4 className="page-title mb-1">{title}</h4>
        <div className="breadcrumb-bar">{group} / {title}</div>
      </div>
      <div className="card">
        <div className="card-body text-center text-muted py-5">
          <i className="bx bx-data" style={{ fontSize: '3rem' }} />
          <p className="mt-2 mb-0">The <strong>{title}</strong> module is coming soon.</p>
        </div>
      </div>
    </>
  )
}
