import 'dotenv/config'

const env = process.env

export const PORT = Number(env.BFF_PORT || 8788)
export const SPA_ORIGIN = env.SPA_BASE_URL || 'http://localhost:5174'
export const PROD = env.NODE_ENV === 'production'

export const SESSION_SECRET =
  env.SESSION_SECRET || 'dev_only_change_me_to_a_long_random_string_min_32_chars'
export const SESSION_COOKIE = env.SESSION_COOKIE || 'hrms_sess'

// Shared secret to verify the SSO token issued by the Portal. Must MATCH the portal.
export const SSO_SECRET = env.SSO_SECRET || 'dev_sso_shared_secret_change_me_min_32_chars_xx'
// Portal login URL — where we send users who aren't authenticated.
export const PORTAL_URL = env.PORTAL_URL || 'http://localhost:5173'

// Session lifetimes
export const IDLE_MS = 30 * 60 * 1000 // 30 min inactivity
export const ABSOLUTE_MS = 8 * 60 * 60 * 1000 // 8 h hard cap
