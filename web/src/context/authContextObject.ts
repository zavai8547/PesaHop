import { createContext } from 'react'
import type { LoginPayload, RegisterPayload, UserProfile } from '../types/auth'

export interface AuthContextValue {
  user: UserProfile | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (payload: LoginPayload) => Promise<UserProfile>
  register: (payload: RegisterPayload) => Promise<UserProfile>
  logout: () => Promise<void>
  refreshProfile: () => Promise<UserProfile | null>
  setUserProfile: (profile: UserProfile) => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
