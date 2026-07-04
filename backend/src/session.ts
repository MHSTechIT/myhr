import { getIronSession } from 'iron-session'
import type { Request, Response } from 'express'
import { SESSION_SECRET, SESSION_COOKIE, PROD, IDLE_MS, ABSOLUTE_MS } from './config.js'
import type { AppUser } from './roles.js'

export interface SessionData {
  user?: AppUser
  loginAt?: number
  lastSeen?: number
}

export const sessionOptions = {
  password: SESSION_SECRET,
  cookieName: SESSION_COOKIE, // 'hrms_sess' — distinct from the portal cookie
  cookieOptions: {
    httpOnly: true,
    secure: PROD,
    sameSite: 'lax' as const,
    path: '/',
  },
}

export async function getSession(req: Request, res: Response) {
  return getIronSession<SessionData>(req, res, sessionOptions)
}

export function sessionFresh(s: SessionData): boolean {
  if (!s.user || !s.loginAt) return false
  const now = Date.now()
  if (now - s.loginAt > ABSOLUTE_MS) return false
  if (s.lastSeen && now - s.lastSeen > IDLE_MS) return false
  return true
}
