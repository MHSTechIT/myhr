import { Router } from 'express'
import { jwtVerify } from 'jose'
import { getSession } from '../session.js'
import { audit } from '../audit.js'
import { SSO_SECRET } from '../config.js'
import type { AppUser } from '../roles.js'

const router = Router()

/* ───────────────── SSO — accept the Portal's signed token, start a session ───────────────── */
router.post('/sso', async (req, res) => {
  const token = String(req.body?.token || '')
  if (!token) return res.status(400).json({ error: 'missing token' })
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(SSO_SECRET), {
      issuer: 'portal',
      audience: 'hrms',
    })
    const user = payload.user as AppUser | undefined
    if (!user?.username) throw new Error('token has no user')

    const session = await getSession(req, res)
    session.user = user
    session.loginAt = Date.now()
    session.lastSeen = Date.now()
    await session.save()

    audit('login', { username: user.username, mode: 'sso' })
    return res.json({ ok: true, user })
  } catch (err: any) {
    audit('failure', { stage: 'sso', error: String(err?.message || err) })
    return res.status(401).json({ error: 'Invalid or expired sign-in token. Please sign in again.' })
  }
})

/* ───────────────── REFRESH (slides the idle window) ───────────────── */
router.post('/refresh', async (req, res) => {
  const session = await getSession(req, res)
  if (!session.user) return res.status(401).json({ error: 'no session' })
  session.lastSeen = Date.now()
  await session.save()
  return res.json({ ok: true })
})

/* ───────────────── LOGOUT ───────────────── */
router.post('/logout', async (req, res) => {
  const session = await getSession(req, res)
  const username = session.user?.username
  session.destroy()
  audit('logout', { username: username || null })
  return res.json({ ok: true })
})

export default router
