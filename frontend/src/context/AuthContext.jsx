import { useEffect, useMemo, useState } from 'react'
import { AuthContext } from './AuthContextValue.js'
import { authService } from '../services/authService.js'

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('jaincart_auth')) || null
    } catch {
      return null
    }
  })
  const [loading, setLoading] = useState(() => Boolean(
    JSON.parse(localStorage.getItem('jaincart_auth'))?.accessToken
  ))

  useEffect(() => {
    let storedToken = null
    try {
      storedToken = JSON.parse(localStorage.getItem('jaincart_auth'))?.accessToken
    } catch {
      storedToken = null
    }
    if (!storedToken) return

    let active = true
    authService.me()
      .then((current) => {
        if (active) {
          setAuth(current)
          localStorage.setItem('jaincart_auth', JSON.stringify(current))
        }
      })
      .catch(() => {
        if (active) {
          setAuth(null)
          localStorage.removeItem('jaincart_auth')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const login = async (payload) => {
    const result = await authService.login(payload)
    setAuth(result)
    localStorage.setItem('jaincart_auth', JSON.stringify(result))
    return result
  }

  const register = async (payload) => {
    const result = await authService.register(payload)
    setAuth(result)
    localStorage.setItem('jaincart_auth', JSON.stringify(result))
    return result
  }

  const logout = async () => {
    try {
      await authService.logout()
    } catch {
      localStorage.removeItem('jaincart_auth')
    }
    setAuth(null)
    localStorage.removeItem('jaincart_auth')
  }

  const value = useMemo(() => ({
    auth,
    user: auth,
    loading,
    isAuthenticated: Boolean(auth?.accessToken),
    isAdmin: Boolean(auth?.roles?.includes('admin')),
    isCustomer: Boolean(auth?.roles?.includes('customer')),
    login,
    register,
    logout,
  }), [auth, loading])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

