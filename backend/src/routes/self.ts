import { Router } from 'express'
import { requireAuth } from '../crud.js'
import { getSession } from '../session.js'
import { query } from '../db.js'

const router = Router()
router.use(requireAuth)

// Resolve the logged-in employee row from the session (username = emp_code).
async function me(req: any, res: any) {
  const s = await getSession(req, res)
  const empCode = s.user?.username
  const { rows } = await query(
    `SELECT e.*, d.name AS department_name, des.name AS designation_name,
            c.name AS company_name, b.name AS branch_name, sh.name AS shift_name
       FROM employees e
       LEFT JOIN departments d ON d.id = e.department_id
       LEFT JOIN designations des ON des.id = e.designation_id
       LEFT JOIN companies c ON c.id = e.company_id
       LEFT JOIN branches b ON b.id = e.branch_id
       LEFT JOIN shifts sh ON sh.id = e.shift_id
      WHERE lower(e.emp_code) = lower($1) LIMIT 1`,
    [empCode]
  )
  return rows[0]
}

const daysBetween = (a: string, b: string) => {
  const d1 = new Date(a), d2 = new Date(b)
  return Math.max(1, Math.round((d2.getTime() - d1.getTime()) / 86400000) + 1)
}

/* ───────── My profile / summary ───────── */
router.get('/profile', async (req, res) => {
  const emp = await me(req, res)
  if (!emp) return res.status(404).json({ error: 'No employee record linked to your account.' })
  res.json(emp)
})

/* ───────── Leave balance (per type: allowed − approved-this-year) ───────── */
router.get('/leave-balance', async (req, res) => {
  try {
    const emp = await me(req, res)
    if (!emp) return res.json([])
    const { rows } = await query(
      `SELECT lt.id, lt.name, lt.code, COALESCE(lt.days_allowed,0)::int AS allowed,
              COALESCE((SELECT sum(lr.days) FROM leave_requests lr
                        WHERE lr.employee_id = $1 AND lr.leave_type_id = lt.id
                          AND lr.status ILIKE 'approved'
                          AND date_part('year', lr.from_date) = date_part('year', current_date)),0)::int AS used
         FROM leave_types lt WHERE lt.active ORDER BY lt.name`,
      [emp.id]
    )
    res.json(rows.map((r) => ({ ...r, remaining: Math.max(0, r.allowed - r.used) })))
  } catch (e: any) { res.status(500).json({ error: e.message }) }
})

/* ───────── My leave requests ───────── */
router.get('/leaves', async (req, res) => {
  try {
    const emp = await me(req, res)
    if (!emp) return res.json([])
    const { rows } = await query(
      `SELECT lr.*, lt.name AS leave_type_name
         FROM leave_requests lr LEFT JOIN leave_types lt ON lt.id = lr.leave_type_id
        WHERE lr.employee_id = $1 ORDER BY lr.applied_at DESC NULLS LAST, lr.id DESC`,
      [emp.id]
    )
    res.json(rows)
  } catch (e: any) { res.status(500).json({ error: e.message }) }
})

router.post('/leaves', async (req, res) => {
  try {
    const emp = await me(req, res)
    if (!emp) return res.status(400).json({ error: 'No employee record linked to your account.' })
    const { leave_type_id, from_date, to_date, reason } = req.body || {}
    if (!leave_type_id || !from_date || !to_date) return res.status(400).json({ error: 'Leave type, from and to dates are required.' })
    const days = Number(req.body?.days) || daysBetween(from_date, to_date)
    const { rows } = await query(
      `INSERT INTO leave_requests (employee_id, leave_type_id, from_date, to_date, days, reason, status)
       VALUES ($1,$2,$3,$4,$5,$6,'Pending') RETURNING id`,
      [emp.id, leave_type_id, from_date, to_date, days, reason || null]
    )
    res.json({ ok: true, id: rows[0].id })
  } catch (e: any) { res.status(500).json({ error: e.message }) }
})

/* ───────── My payslips ───────── */
router.get('/payslips', async (req, res) => {
  try {
    const emp = await me(req, res)
    if (!emp) return res.json([])
    const { rows } = await query(
      `SELECT * FROM payroll WHERE employee_id = $1 ORDER BY period DESC NULLS LAST, id DESC`, [emp.id]
    )
    res.json(rows)
  } catch (e: any) { res.status(500).json({ error: e.message }) }
})

/* ───────── My grievances ───────── */
router.get('/grievances', async (req, res) => {
  try {
    const emp = await me(req, res)
    if (!emp) return res.json([])
    const { rows } = await query(`SELECT * FROM grievances WHERE employee_id = $1 ORDER BY id DESC`, [emp.id])
    res.json(rows)
  } catch (e: any) { res.status(500).json({ error: e.message }) }
})

router.post('/grievances', async (req, res) => {
  try {
    const emp = await me(req, res)
    if (!emp) return res.status(400).json({ error: 'No employee record linked to your account.' })
    const { subject, description } = req.body || {}
    if (!subject) return res.status(400).json({ error: 'Subject is required.' })
    const { rows } = await query(
      `INSERT INTO grievances (employee_id, subject, description, status) VALUES ($1,$2,$3,'Open') RETURNING id`,
      [emp.id, subject, description || null]
    )
    res.json({ ok: true, id: rows[0].id })
  } catch (e: any) { res.status(500).json({ error: e.message }) }
})

/* ───────── My support tickets / complaints (category distinguishes them) ───────── */
router.get('/tickets', async (req, res) => {
  try {
    const emp = await me(req, res)
    if (!emp) return res.json([])
    const { rows } = await query(`SELECT * FROM support_tickets WHERE employee_id = $1 ORDER BY id DESC`, [emp.id])
    res.json(rows)
  } catch (e: any) { res.status(500).json({ error: e.message }) }
})

router.post('/tickets', async (req, res) => {
  try {
    const emp = await me(req, res)
    if (!emp) return res.status(400).json({ error: 'No employee record linked to your account.' })
    const { subject, category, priority } = req.body || {}
    if (!subject) return res.status(400).json({ error: 'Subject is required.' })
    const { rows } = await query(
      `INSERT INTO support_tickets (employee_id, subject, category, priority, status) VALUES ($1,$2,$3,$4,'Open') RETURNING id`,
      [emp.id, subject, category || null, priority || 'Normal']
    )
    res.json({ ok: true, id: rows[0].id })
  } catch (e: any) { res.status(500).json({ error: e.message }) }
})

/* ───────── My team (people who report to me) ───────── */
router.get('/team', async (req, res) => {
  try {
    const emp = await me(req, res)
    if (!emp) return res.json([])
    const myName = `${emp.first_name || ''} ${emp.last_name || ''}`.trim()
    const { rows } = await query(
      `SELECT e.id, e.emp_code, e.first_name, e.last_name, e.status, e.personal_mobile, e.mhs_email,
              d.name AS department_name, des.name AS designation_name
         FROM employees e
         LEFT JOIN departments d ON d.id = e.department_id
         LEFT JOIN designations des ON des.id = e.designation_id
        WHERE e.reporting_manager IS NOT NULL AND e.reporting_manager <> ''
          AND lower(e.reporting_manager) = lower($1)
        ORDER BY e.first_name`,
      [myName]
    )
    res.json(rows)
  } catch (e: any) { res.status(500).json({ error: e.message }) }
})

/* ───────── News & events feed (everyone) ───────── */
router.get('/news', async (_req, res) => {
  try {
    const { rows } = await query(`SELECT * FROM news_events ORDER BY event_date DESC NULLS LAST, id DESC LIMIT 50`)
    res.json(rows)
  } catch (e: any) { res.status(500).json({ error: e.message }) }
})

export default router
