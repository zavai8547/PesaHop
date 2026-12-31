export interface AuthTokens {
  accessToken: string
  refreshToken: string
  expiresIn: number
  tokenType: string
}

export interface UserProfile {
  id: string
  fullName: string
  businessName: string
  email: string
  phoneNumber: string
  role: string
  status?: string
  createdAt: string
  lastLoginAt?: string | null
  businessDescription?: string
  businessEmail?: string
  businessPhone?: string
  businessLocation?: string
  businessWebsite?: string
}

export interface RegisterPayload {
  fullName: string
  businessName: string
  email: string
  phoneNumber: string
  password: string
  acceptTerms: boolean
}

export interface RegisterResponse extends AuthTokens {
  user: UserProfile
}

export interface LoginPayload {
  email: string
  password: string
}

export interface MfaChallengeResponse {
  mfaRequired: true
  mfaChallengeToken: string
  maskedEmail: string
  expiresIn: number
  message: string
}

export type LoginApiResponse = AuthTokens | MfaChallengeResponse

export function isMfaChallengeResponse(
  response: LoginApiResponse,
): response is MfaChallengeResponse {
  return (
    'mfaRequired' in response &&
    response.mfaRequired === true &&
    typeof response.mfaChallengeToken === 'string' &&
    response.mfaChallengeToken.length > 0
  )
}

export type LoginResult =
  | { mfaRequired: false; user: UserProfile }
  | { mfaRequired: true; challenge: MfaChallengeResponse }

export interface ResendMfaResponse {
  message: string
  expiresIn: number
}

export interface ResetPasswordPayload {
  token: string
  newPassword: string
}

export interface ChangePasswordPayload {
  currentPassword: string
  newPassword: string
}

export interface MessageResponse {
  message: string
}
