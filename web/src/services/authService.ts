import {
  isMfaChallengeResponse,
  type AuthTokens,
  type ChangePasswordPayload,
  type LoginApiResponse,
  type LoginPayload,
  type MessageResponse,
  type RegisterPayload,
  type RegisterResponse,
  type ResendMfaResponse,
  type ResetPasswordPayload,
  type UserProfile,
} from '../types/auth'
import { apiRequest, clearTokens, getStoredTokens, saveTokens } from './api'

export async function registerUser(payload: RegisterPayload): Promise<RegisterResponse> {
  return apiRequest<RegisterResponse>('/api/v1/auth/register', {
    method: 'POST',
    body: payload,
  })
}

export async function loginUser(payload: LoginPayload): Promise<LoginApiResponse> {
  const response = await apiRequest<LoginApiResponse>('/api/v1/auth/login', {
    method: 'POST',
    body: payload,
  })
  if (!isMfaChallengeResponse(response)) {
    saveTokens(response)
  }
  return response
}

export async function verifyAdminMfaCode(
  challengeToken: string,
  code: string,
): Promise<AuthTokens> {
  const tokens = await apiRequest<AuthTokens>('/api/v1/auth/mfa/verify', {
    method: 'POST',
    body: { challengeToken, code },
  })
  saveTokens(tokens)
  return tokens
}

export function resendAdminMfaCode(challengeToken: string): Promise<ResendMfaResponse> {
  return apiRequest<ResendMfaResponse>('/api/v1/auth/mfa/resend', {
    method: 'POST',
    body: { challengeToken },
  })
}

export async function logoutUser(): Promise<void> {
  const tokens = getStoredTokens()
  clearTokens()

  if (!tokens?.refreshToken) return

  try {
    await apiRequest<MessageResponse>('/api/v1/auth/logout', {
      method: 'POST',
      body: { refreshToken: tokens.refreshToken },
    })
  } catch {
    // Local session is already cleared even if backend revocation fails
  }
}

export function requestPasswordReset(email: string): Promise<MessageResponse> {
  return apiRequest<MessageResponse>('/api/v1/auth/forgot-password', {
    method: 'POST',
    body: { email },
  })
}

export function resetPassword(payload: ResetPasswordPayload): Promise<MessageResponse> {
  return apiRequest<MessageResponse>('/api/v1/auth/reset-password', {
    method: 'POST',
    body: payload,
  })
}

export function fetchCurrentProfile(): Promise<UserProfile> {
  return apiRequest<UserProfile>('/api/v1/profile/me', {
    method: 'GET',
    auth: true,
  })
}

export async function changePassword(payload: ChangePasswordPayload): Promise<AuthTokens> {
  const tokens = await apiRequest<AuthTokens>('/api/v1/auth/change-password', {
    method: 'POST',
    auth: true,
    body: payload,
  })
  saveTokens(tokens)
  return tokens
}

export function verifyEmailToken(token: string): Promise<MessageResponse> {
  return apiRequest<MessageResponse>('/api/v1/auth/verify-email', {
    method: 'POST',
    body: { token },
  })
}

export function resendVerificationEmail(email: string): Promise<MessageResponse> {
  return apiRequest<MessageResponse>('/api/v1/auth/resend-verification', {
    method: 'POST',
    body: { email },
  })
}
