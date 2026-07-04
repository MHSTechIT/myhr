import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import pinoHttp from 'pino-http'
import { PORT, SPA_ORIGIN } from './config.js'
import logger from './audit.js'
import { getSession, sessionFresh } from './session.js'
import authRoutes from './routes/auth.js'
import meRoutes from './routes/me.js'
import dataRoutes from './routes/data.js'
import selfRoutes from './routes/self.js'

const app = express()
app.set('trust proxy', 1)
app.use(helmet({ contentSecurityPolicy: false }))
app.use(
  cors({
    origin: SPA_ORIGIN,
    credentials: true,
  })
)
app.use(express.json())
app.use(pinoHttp({ logger, autoLogging: { ignore: (req) => req.url === '/healthz' } }))

app.get('/healthz', (_req, res) => {
  res.json({ ok: true, app: 'hrms', mode: 'sso' })
})

// Auth + identity
app.use('/auth', authRoutes)
app.use('/api', meRoutes)

// Employee self-service (scoped to the logged-in employee)
app.use('/api/self', selfRoutes)

// HRMS data API (Postgres-backed CRUD for all modules)
app.use('/api', dataRoutes)

// Authenticated API boundary fallback for anything unmatched above.
app.all('/api/*', async (req, res) => {
  const session = await getSession(req, res)
  if (!session.user || !sessionFresh(session)) {
    return res.status(401).json({ error: 'unauthenticated' })
  }
  res.status(404).json({ error: 'not_found', path: req.path })
})

app.listen(PORT, '127.0.0.1', () => {
  logger.info(`HRMS BFF listening on http://127.0.0.1:${PORT}  ·  auth=SSO (token from portal)`)
})
