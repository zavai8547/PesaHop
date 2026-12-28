import { createContext } from 'react'
import type { LoginPayload, LoginResult, RegisterPayload, UserProfile } from '../types/auth'

export interface AuthContextValue {
  user: UserProfile | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (payload: LoginPayload) => Promise<LoginResult>
  completeMfaLogin: (challengeToken: string, code: string) => Promise<UserProfile>
  register: (payload: RegisterPayload) => Promise<UserProfile>
  logout: () => Promise<void>
  refreshProfile: () => Promise<UserProfile | null>
  setUserProfile: (profile: UserProfile) => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
