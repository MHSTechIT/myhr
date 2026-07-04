import { Routes, Route, Navigate, Outlet } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './auth/ProtectedRoute'
import AdminRoute from './auth/AdminRoute'
import Dashboard from './pages/Dashboard'
import Profile from './pages/Profile'
import FeaturePage from './pages/FeaturePage'
import ResourcePage from './components/ResourcePage'
import NotFound from './pages/NotFound'
import SsoLanding from './pages/SsoLanding'
import EmployeeOrAdmin from './components/EmployeeOrAdmin'
import { flatRoutes, MENU } from './data/menu'
import { RESOURCES } from './data/resources'
import MyLeave from './pages/self/MyLeave'
import LeaveHistory from './pages/self/LeaveHistory'
import MyPayslips from './pages/self/MyPayslips'
import MyGrievances from './pages/self/MyGrievances'
import SupportTickets from './pages/self/SupportTickets'
import ComplaintsFeedback from './pages/self/ComplaintsFeedback'
import NewsEvents from './pages/self/NewsEvents'
import MyTeam from './pages/self/MyTeam'

// Employee self-service views (non-admins). Admins keep the management table.
const SELF_PAGES: Record<string, JSX.Element> = {
  '/app/operations/leave-request': <MyLeave />,
  '/app/operations/leave-history': <LeaveHistory />,
  '/app/operations/payroll': <MyPayslips />,
  '/app/operations/grievance': <MyGrievances />,
  '/app/operations/support-ticket': <SupportTickets />,
  '/app/operations/complaints-feedback': <ComplaintsFeedback />,
  '/app/operations/news-events': <NewsEvents />,
  '/app/operations/my-team': <MyTeam />,
}

// Paths only the admin may open (admin-only groups + admin-only leaves).
const ADMIN_PATHS = new Set<string>()
for (const g of MENU) {
  for (const c of g.children || []) {
    if (g.adminOnly || c.adminOnly) ADMIN_PATHS.add(c.path)
  }
}

export default function App() {
  const hrmsLeaves = flatRoutes().filter((l) => !['/app/dashboard', '/app/profile'].includes(l.path))

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/app/dashboard" replace />} />
      <Route path="/sso" element={<SsoLanding />} />

      <Route path="/app" element={<ProtectedRoute><Outlet /></ProtectedRoute>}>
        <Route index element={<Navigate to="/app/dashboard" replace />} />
        <Route element={<Layout />}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="profile" element={<Profile />} />
          {hrmsLeaves.map((l) => {
            const page = RESOURCES[l.path] ? <ResourcePage /> : <FeaturePage />
            let element = ADMIN_PATHS.has(l.path) || l.path.startsWith('/app/masters/') ? <AdminRoute>{page}</AdminRoute> : page
            if (SELF_PAGES[l.path]) element = <EmployeeOrAdmin self={SELF_PAGES[l.path]} admin={page} />
            return <Route key={l.path} path={l.path.replace('/app/', '')} element={element} />
          })}
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
