import { Router } from 'express'
import { crudRouter, requireAuth, requireAdmin, type CrudConfig } from '../crud.js'
import { query } from '../db.js'

// Admin-only resources: master controls + all-employee operations/report data.
// Regular employees use the scoped /api/self/* endpoints instead, never these.
const ADMIN_RESOURCES = new Set([
  // masters
  'companies', 'branches', 'departments', 'designations', 'shifts', 'holidays',
  'leave-types', 'roles', 'screens', 'user-screen-access',
  // operations / reports (expose all-employee data)
  'employees', 'leave-requests', 'payroll', 'recruitment', 'transfers',
  'grievances', 'support-tickets', 'news-events',
])

const router = Router()
router.use(requireAuth)

// resource path -> CRUD config
const RESOURCES: Record<string, CrudConfig> = {
  companies: { table: 'companies', columns: ['name', 'code', 'email', 'phone', 'address', 'active'], searchColumns: ['name', 'code', 'email'] },
  branches: {
    table: 'branches',
    columns: ['company_id', 'name', 'code', 'city', 'phone', 'address', 'active'],
    searchColumns: ['name', 'code', 'city'],
    listSelect: 'SELECT branches.*, companies.name AS company_name FROM branches LEFT JOIN companies ON companies.id = branches.company_id',
  },
  departments: { table: 'departments', columns: ['name', 'code', 'active'], searchColumns: ['name', 'code'] },
  designations: {
    table: 'designations',
    // department_ids = int[] (a designation can belong to multiple departments)
    columns: ['name', 'department_ids', 'active'],
    searchColumns: ['name'],
    listSelect: `SELECT designations.*,
        (SELECT string_agg(d.name, ', ' ORDER BY d.name)
           FROM departments d WHERE d.id = ANY(designations.department_ids)) AS department_name
      FROM designations`,
  },
  shifts: { table: 'shifts', columns: ['name', 'start_time', 'end_time', 'active'], searchColumns: ['name'] },
  holidays: { table: 'holidays', columns: ['name', 'holiday_date', 'type', 'active'], searchColumns: ['name', 'type'] },
  'leave-types': { table: 'leave_types', columns: ['name', 'code', 'days_allowed', 'paid', 'active'], searchColumns: ['name', 'code'] },
  roles: { table: 'roles', columns: ['name', 'level', 'active'], searchColumns: ['name'] },
  screens: { table: 'screens', columns: ['name', 'module', 'url', 'active'], searchColumns: ['name', 'module'] },
  'user-screen-access': {
    table: 'user_screen_access',
    columns: ['role_id', 'screen_id', 'can_view', 'can_edit'],
    listSelect: 'SELECT user_screen_access.*, roles.name AS role_name, screens.name AS screen_name FROM user_screen_access LEFT JOIN roles ON roles.id = user_screen_access.role_id LEFT JOIN screens ON screens.id = user_screen_access.screen_id',
  },
  employees: {
    table: 'employees',
    columns: [
      'emp_code', 'prefix', 'first_name', 'last_name', 'email', 'phone', 'gender', 'dob', 'date_of_joining', 'status',
      'company_id', 'department_id', 'designation_id', 'branch_id', 'shift_id', 'role_id',
      'confirmation_date', 'relieving_month', 'employment_type', 'employment_mode', 'reporting_manager', 'team_leader', 'manager', 'location',
      'educational_qualifications', 'degree', 'total_experience', 'experience_mhs', 'age',
      'spouse_name', 'spouse_dob', 'father_mother_name', 'blood_group',
      'personal_mobile', 'mhs_email', 'personal_email', 'local_address', 'permanent_address',
      'emergency_contact_name', 'emergency_contact_number',
      'pan', 'aadhar_no', 'uan_no', 'ctc', 'bank_account', 'ifsc_code', 'bank_name',
    ],
    searchColumns: ['emp_code', 'first_name', 'mhs_email', 'personal_email', 'personal_mobile', 'pan', 'aadhar_no'],
    listSelect: `SELECT employees.*,
        (employees.first_name || ' ' || COALESCE(employees.last_name,'')) AS full_name,
        companies.name AS company_name,
        departments.name AS department_name,
        designations.name AS designation_name,
        branches.name AS branch_name,
        roles.name AS role_name,
        shifts.name AS shift_name
      FROM employees
      LEFT JOIN companies ON companies.id = employees.company_id
      LEFT JOIN departments ON departments.id = employees.department_id
      LEFT JOIN designations ON designations.id = employees.designation_id
      LEFT JOIN branches ON branches.id = employees.branch_id
      LEFT JOIN roles ON roles.id = employees.role_id
      LEFT JOIN shifts ON shifts.id = employees.shift_id`,
  },
  'leave-requests': {
    table: 'leave_requests',
    columns: ['employee_id', 'leave_type_id', 'from_date', 'to_date', 'days', 'reason', 'status', 'approver_note'],
    searchColumns: ['reason', 'status'],
    listSelect: `SELECT leave_requests.*,
        (employees.first_name || ' ' || COALESCE(employees.last_name,'')) AS employee_name,
        employees.emp_code AS emp_code,
        leave_types.name AS leave_type_name
      FROM leave_requests
      LEFT JOIN employees ON employees.id = leave_requests.employee_id
      LEFT JOIN leave_types ON leave_types.id = leave_requests.leave_type_id`,
  },
  payroll: {
    table: 'payroll',
    columns: ['employee_id', 'period', 'basic', 'allowances', 'deductions', 'net', 'status'],
    searchColumns: ['period', 'status'],
    listSelect: `SELECT payroll.*, (employees.first_name || ' ' || COALESCE(employees.last_name,'')) AS employee_name FROM payroll LEFT JOIN employees ON employees.id = payroll.employee_id`,
  },
  recruitment: {
    table: 'recruitment',
    columns: ['position', 'department_id', 'openings', 'status', 'posted_at'],
    searchColumns: ['position', 'status'],
    listSelect: 'SELECT recruitment.*, departments.name AS department_name FROM recruitment LEFT JOIN departments ON departments.id = recruitment.department_id',
  },
  transfers: {
    table: 'transfers',
    columns: ['employee_id', 'from_branch_id', 'to_branch_id', 'effective_date', 'reason', 'status'],
    searchColumns: ['status', 'reason'],
    listSelect: `SELECT transfers.*,
        (employees.first_name || ' ' || COALESCE(employees.last_name,'')) AS employee_name,
        fb.name AS from_branch_name, tb.name AS to_branch_name
      FROM transfers
      LEFT JOIN employees ON employees.id = transfers.employee_id
      LEFT JOIN branches fb ON fb.id = transfers.from_branch_id
      LEFT JOIN branches tb ON tb.id = transfers.to_branch_id`,
  },
  grievances: {
    table: 'grievances',
    columns: ['employee_id', 'subject', 'description', 'status'],
    searchColumns: ['subject', 'status'],
    listSelect: `SELECT grievances.*, (employees.first_name || ' ' || COALESCE(employees.last_name,'')) AS employee_name FROM grievances LEFT JOIN employees ON employees.id = grievances.employee_id`,
  },
  'support-tickets': {
    table: 'support_tickets',
    columns: ['employee_id', 'subject', 'category', 'priority', 'status'],
    searchColumns: ['subject', 'category', 'status'],
    listSelect: `SELECT support_tickets.*, (employees.first_name || ' ' || COALESCE(employees.last_name,'')) AS employee_name FROM support_tickets LEFT JOIN employees ON employees.id = support_tickets.employee_id`,
  },
  'news-events': { table: 'news_events', columns: ['title', 'body', 'event_date', 'type'], searchColumns: ['title', 'type'] },
}

for (const [path, cfg] of Object.entries(RESOURCES)) {
  if (ADMIN_RESOURCES.has(path)) router.use('/' + path, requireAdmin, crudRouter(cfg))
  else router.use('/' + path, crudRouter(cfg))
}

// Lightweight {id,label} option lists for form dropdowns.
const OPTIONS: Record<string, string> = {
  companies: "SELECT id, name AS label FROM companies WHERE active ORDER BY name",
  branches: "SELECT id, name AS label FROM branches WHERE active ORDER BY name",
  departments: "SELECT id, name AS label FROM departments WHERE active ORDER BY name",
  designations: "SELECT id, name AS label FROM designations WHERE active ORDER BY name",
  shifts: "SELECT id, name AS label FROM shifts WHERE active ORDER BY name",
  roles: "SELECT id, name AS label FROM roles WHERE active ORDER BY name",
  screens: "SELECT id, name AS label FROM screens WHERE active ORDER BY name",
  'leave-types': "SELECT id, name AS label FROM leave_types WHERE active ORDER BY name",
  employees: "SELECT id, (emp_code || ' · ' || first_name || ' ' || COALESCE(last_name,'')) AS label FROM employees ORDER BY first_name",
}
router.get('/options/:name', requireAdmin, async (req, res) => {
  const sql = OPTIONS[req.params.name]
  if (!sql) return res.status(404).json({ error: 'unknown option list' })
  try {
    const { rows } = await query(sql)
    res.json(rows)
  } catch (e: any) {
    res.status(500).json({ error: e.message })
  }
})

// Live dashboard metrics (real DB counts).
router.get('/dashboard', async (_req, res) => {
  try {
    const [tot, active, onLeave, openPos, byDept, leaves] = await Promise.all([
      query(`SELECT count(*)::int n FROM employees`),
      query(`SELECT count(*)::int n FROM employees WHERE status ILIKE 'active'`),
      query(`SELECT count(DISTINCT employee_id)::int n FROM leave_requests WHERE status ILIKE 'approved' AND current_date BETWEEN from_date AND to_date`),
      query(`SELECT COALESCE(sum(openings),0)::int n FROM recruitment WHERE status ILIKE 'open'`),
      query(`SELECT d.name, count(e.id)::int AS count FROM departments d JOIN employees e ON e.department_id = d.id GROUP BY d.name ORDER BY count DESC LIMIT 8`),
      query(`SELECT lr.id, lr.status, lt.name AS type,
                (emp.first_name || ' ' || COALESCE(emp.last_name,'')) AS employee
             FROM leave_requests lr
             LEFT JOIN employees emp ON emp.id = lr.employee_id
             LEFT JOIN leave_types lt ON lt.id = lr.leave_type_id
             ORDER BY lr.applied_at DESC LIMIT 6`),
    ])
    res.json({
      stats: {
        totalEmployees: tot.rows[0].n,
        presentToday: active.rows[0].n,
        onLeave: onLeave.rows[0].n,
        openPositions: openPos.rows[0].n,
      },
      byDepartment: byDept.rows,
      leaveRequests: leaves.rows,
    })
  } catch (e: any) {
    res.status(500).json({ error: e.message })
  }
})

export default router
