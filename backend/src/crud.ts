import { Router, type Request, type Response, type NextFunction } from 'express'
import { query } from './db.js'
import { getSession, sessionFresh } from './session.js'

// Require a valid session for every data API call.
export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const s = await getSession(req, res)
  if (!s.user || !sessionFresh(s)) return res.status(401).json({ error: 'unauthenticated' })
  next()
}

// Require the admin group (master controls). Non-admins get 403.
export async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const s = await getSession(req, res)
  if (!s.user || !sessionFresh(s)) return res.status(401).json({ error: 'unauthenticated' })
  if (!s.user.groups?.includes('admin')) return res.status(403).json({ error: 'admin only' })
  next()
}

export interface CrudConfig {
  table: string
  columns: string[] // writable columns (whitelist)
  searchColumns?: string[] // bare column names on the base table
  listSelect?: string // custom SELECT (joins) — must use the real table name, no alias
}

const clean = (v: any) => (v === '' || v === undefined ? null : v)

function handleErr(res: Response, e: any) {
  // FK violation → 409 (e.g. deleting a referenced master)
  if (e?.code === '23503') return res.status(409).json({ error: 'This record is referenced by other data and cannot be changed/deleted.' })
  if (e?.code === '23505') return res.status(409).json({ error: 'A record with this unique value already exists.' })
  res.status(500).json({ error: e?.message || 'Server error' })
}

export function crudRouter(cfg: CrudConfig): Router {
  const r = Router()
  const base = cfg.listSelect || `SELECT * FROM ${cfg.table}`
  const order = `${cfg.table}.id DESC`

  // LIST  (?search=&limit=&offset=)
  r.get('/', async (req, res) => {
    try {
      const params: any[] = []
      let where = ''
      const search = String(req.query.search || '').trim()
      if (search && cfg.searchColumns?.length) {
        params.push('%' + search + '%')
        where = ' WHERE ' + cfg.searchColumns.map((c) => `${cfg.table}.${c}::text ILIKE $1`).join(' OR ')
      }
      const limit = Math.min(Number(req.query.limit) || 200, 2000)
      const offset = Number(req.query.offset) || 0
      const { rows } = await query(`${base}${where} ORDER BY ${order} LIMIT ${limit} OFFSET ${offset}`, params)
      res.json(rows)
    } catch (e) { handleErr(res, e) }
  })

  // GET one
  r.get('/:id', async (req, res) => {
    try {
      const { rows } = await query(`${base} WHERE ${cfg.table}.id = $1`, [req.params.id])
      if (!rows.length) return res.status(404).json({ error: 'Not found' })
      res.json(rows[0])
    } catch (e) { handleErr(res, e) }
  })

  // CREATE
  r.post('/', async (req, res) => {
    try {
      const cols = cfg.columns.filter((c) => c in (req.body || {}))
      if (!cols.length) return res.status(400).json({ error: 'No valid fields provided' })
      const vals = cols.map((c) => clean(req.body[c]))
      const ph = cols.map((_, i) => '$' + (i + 1)).join(', ')
      const { rows } = await query(`INSERT INTO ${cfg.table} (${cols.join(', ')}) VALUES (${ph}) RETURNING *`, vals)
      res.status(201).json(rows[0])
    } catch (e) { handleErr(res, e) }
  })

  // UPDATE
  r.put('/:id', async (req, res) => {
    try {
      const cols = cfg.columns.filter((c) => c in (req.body || {}))
      if (!cols.length) return res.status(400).json({ error: 'No valid fields provided' })
      const set = cols.map((c, i) => `${c} = $${i + 1}`).join(', ')
      const vals = cols.map((c) => clean(req.body[c]))
      vals.push(req.params.id)
      const { rows } = await query(`UPDATE ${cfg.table} SET ${set} WHERE id = $${cols.length + 1} RETURNING *`, vals)
      if (!rows.length) return res.status(404).json({ error: 'Not found' })
      res.json(rows[0])
    } catch (e) { handleErr(res, e) }
  })

  // DELETE
  r.delete('/:id', async (req, res) => {
    try {
      const { rowCount } = await query(`DELETE FROM ${cfg.table} WHERE id = $1`, [req.params.id])
      if (!rowCount) return res.status(404).json({ error: 'Not found' })
      res.json({ deleted: rowCount })
    } catch (e) { handleErr(res, e) }
  })

  return r
}
