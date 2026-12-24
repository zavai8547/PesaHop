import { useCallback, useEffect, useState, type ReactNode } from 'react'
import type { LoginPayload, RegisterPayload, UserProfile } from '../types/auth'
import { clearTokens, getStoredTokens, setOnUnauthorizedHandler } from '../services/api'
import {
  fetchCurrentProfile,
  loginUser,
  logoutUser,
  registerUser,
} from '../services/authService'
import { AuthContext } from './authContextObject'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(() => Boolean(getStoredTokens()))

  const refreshProfile = useCallback(async (): Promise<UserProfile | null> => {
    if (!getStoredTokens()) {
      setUser(null)
      return null
    }

    try {
      const profile = await fetchCurrentProfile()
      setUser(profile)
      return profile
    } catch {
      clearTokens()
      setUser(null)
      return null
    }
  }, [])

  useEffect(() => {
    setOnUnauthorizedHandler(() => {
      clearTokens()
      setUser(null)
    })

    return () => setOnUnauthorizedHandler(null)
  }, [])

  useEffect(() => {
    let active = true

    if (!getStoredTokens()) {
      return
    }

    fetchCurrentProfile()
      .then((profile) => {
        if (active) setUser(profile)
      })
      .catch(() => {
        clearTokens()
        if (active) setUser(null)
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const login = useCallback(async (payload: LoginPayload): Promise<UserProfile> => {
    await loginUser(payload)
    const profile = await fetchCurrentProfile()
    setUser(profile)
    return profile
  }, [])

  const register = useCallback(async (payload: RegisterPayload): Promise<UserProfile> => {
    const response = await registerUser(payload)
    return response.user
  }, [])

  const logout = useCallback(async (): Promise<void> => {
    await logoutUser()
    setUser(null)
  }, [])

  const setUserProfile = useCallback((profile: UserProfile): void => {
    setUser(profile)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: user !== null,
        isLoading,
        login,
        register,
        logout,
        refreshProfile,
        setUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
