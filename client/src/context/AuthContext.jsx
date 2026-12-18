import { useCallback, useEffect, useMemo, useState } from 'react'
import { api } from '../api/client.js'
import { AuthContext } from '../hooks/useAuth.js'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    api('/auth/me')
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setChecking(false))
  }, [])

  const login = useCallback(async (email, password) => {
    const data = await api('/auth/login', { method: 'POST', body: { email, password } })
    if (data.twoFactor) return data
    setUser(data.user)
    return { twoFactor: false }
  }, [])

  const verifyCode = useCallback(async (ticket, code) => {
    const data = await api('/auth/login/code', { method: 'POST', body: { ticket, code } })
    setUser(data.user)
  }, [])

  const logout = useCallback(async () => {
    await api('/auth/logout', { method: 'POST' }).catch(() => {})
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, checking, login, verifyCode, logout, setUser }),
    [user, checking, login, verifyCode, logout],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
