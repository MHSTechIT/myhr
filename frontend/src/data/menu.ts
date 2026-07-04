export interface MenuLeaf {
  label: string
  path: string
  adminOnly?: boolean // only the admin sees / can open this page
}
export interface MenuGroup {
  heading?: string
  label: string
  icon: string
  path?: string
  children?: MenuLeaf[]
  adminOnly?: boolean // only the admin sees this section
}

// Mirrors the Angular HRMS feature modules (masters / operations / reports)
export const MENU: MenuGroup[] = [
  { heading: 'Dashboards', label: 'Dashboard', icon: 'bx-home-smile', path: '/app/dashboard' },
  {
    heading: 'HRMS',
    label: 'Masters',
    icon: 'bx-cog',
    adminOnly: true,
    children: [
      { label: 'Company', path: '/app/masters/company' },
      { label: 'Branch', path: '/app/masters/branch' },
      { label: 'Department', path: '/app/masters/department' },
      { label: 'Designation', path: '/app/masters/designation' },
      { label: 'Shift', path: '/app/masters/shift' },
      { label: 'Holidays', path: '/app/masters/holidays' },
      { label: 'Leave Type', path: '/app/masters/leave-type' },
      { label: 'Leave Applicable', path: '/app/masters/leave-applicable' },
      { label: 'Role', path: '/app/masters/role' },
      { label: 'Screen', path: '/app/masters/screen' },
      { label: 'User Screen Access', path: '/app/masters/user-screen-access' },
    ],
  },
  {
    label: 'Operations',
    icon: 'bx-briefcase-alt-2',
    children: [
      { label: 'Employee', path: '/app/operations/employee', adminOnly: true },
      { label: 'My Team', path: '/app/operations/my-team' },
      { label: 'Leave Request', path: '/app/operations/leave-request' },
      { label: 'Leave Approval', path: '/app/operations/leave-approval', adminOnly: true },
      { label: 'Leave History', path: '/app/operations/leave-history' },
      { label: 'Payroll', path: '/app/operations/payroll' },
      { label: 'Recruitment', path: '/app/operations/recruitment', adminOnly: true },
      { label: 'Transfer', path: '/app/operations/transfer', adminOnly: true },
      { label: 'Exit / Rehire', path: '/app/operations/exit-rehire', adminOnly: true },
      { label: 'Grievance', path: '/app/operations/grievance' },
      { label: 'Complaints & Feedback', path: '/app/operations/complaints-feedback' },
      { label: 'News & Events', path: '/app/operations/news-events' },
      { label: 'Support Tickets', path: '/app/operations/support-ticket' },
    ],
  },
  {
    label: 'Reports',
    icon: 'bx-bar-chart-alt-2',
    adminOnly: true,
    children: [
      { label: 'Attendance', path: '/app/reports/attendance' },
      { label: 'Employee', path: '/app/reports/employee' },
      { label: 'Employee Exit', path: '/app/reports/employee-exit' },
      { label: 'Employee Transfer', path: '/app/reports/employee-transfer' },
      { label: 'Grievance', path: '/app/reports/grievance' },
      { label: 'Education', path: '/app/reports/education' },
      { label: 'Immigration', path: '/app/reports/immigration' },
    ],
  },
  { heading: 'Account', label: 'My Profile', icon: 'bx-user', path: '/app/profile' },
]

// Flat list of leaf routes for building <Route> elements
export function flatRoutes(): MenuLeaf[] {
  const out: MenuLeaf[] = []
  for (const g of MENU) {
    if (g.path) out.push({ label: g.label, path: g.path })
    g.children?.forEach((c) => out.push(c))
  }
  return out
}
