import { type ReactNode, createContext, useContext, useState, useEffect, useCallback } from 'react'
import type { User, UserRole } from '@/types'
import { api, setToken, getToken } from '@/lib/api'

interface AuthContextType {
  user: User | null
  isLoading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
  hasRole: (...roles: UserRole[]) => boolean
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  signIn: async () => {},
  signOut: async () => {},
  hasRole: () => false,
})

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const loadUser = useCallback(async () => {
    if (!getToken()) {
      setIsLoading(false)
      return
    }
    try {
      const userData = await api.getMe() as User
      setUser(userData)
    } catch {
      setToken(null)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => { loadUser() }, [loadUser])

  const signIn = useCallback(async (email: string, password: string) => {
    const result = await api.login(email, password) as { user: User; token: string }
    setToken(result.token)
    setUser(result.user)
  }, [])

  const signOut = useCallback(async () => {
    setToken(null)
    setUser(null)
  }, [])

  const hasRole = useCallback((...roles: UserRole[]) => {
    if (!user) return false
    return roles.includes(user.role)
  }, [user])

  return (
    <AuthContext.Provider value={{ user, isLoading, signIn, signOut, hasRole }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
