import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react'

export interface AppCard {
  key: string
  name: string
  desc: string
  url: string
  icon: string
  color: string
  group: string
}

export interface User {
  username: string
  name: string
  email: string
  profile: string
  picture: string
  groups: string[]
  roleid: number
  roles: string[]
  cards: string[] // allowed card keys
}

interface AuthState {
  user: User | null
  catalog: AppCard[]
  isAuthenticated: boolean
  loading: boolean
  login: () => void
  logout: () => Promise<void>
  refresh: () => Promise<void>
}

const AuthContext = createContext<AuthState | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [catalog, setCatalog] = useState<AppCard[]>([])
  const [loading, setLoading] = useState(true)

  const fetchMe = useCallback(async () => {
    try {
      const res = await fetch('/api/me', { credentials: 'include' })
      if (res.ok) {
        const data = await res.json()
        setUser(data.user)
        setCatalog(data.catalog ?? [])
      } else {
        setUser(null)
      }
    } catch {
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchMe()
  }, [fetchMe])

  const PORTAL_URL = import.meta.env.VITE_PORTAL_URL || 'http://localhost:5173'

  // Login lives in the Portal app.
  const login = () => {
    window.location.href = `${PORTAL_URL}/login`
  }

  const logout = async () => {
    try {
      await fetch('/auth/logout', { method: 'POST', credentials: 'include' })
    } catch {
      /* ignore */
    }
    setUser(null)
    window.location.href = `${PORTAL_URL}/login`
  }

  const refresh = async () => {
    await fetch('/auth/refresh', { method: 'POST', credentials: 'include' })
    await fetchMe()
  }

  return (
    <AuthContext.Provider
      value={{ user, catalog, isAuthenticated: !!user, loading, login, logout, refresh }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
