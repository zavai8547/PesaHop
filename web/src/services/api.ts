import type { AuthTokens } from '../types/auth'

const STORAGE_KEY = 'pesahop_auth_tokens_v1'

export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5145'
).replace(/\/+$/, '')

export class ApiError extends Error {
  status: number
  title?: string
  detail?: string
  retryAfterSeconds?: number
  fieldErrors?: Record<string, string[]>

  constructor(
    message: string,
    status: number,
    options?: {
      title?: string
      detail?: string
      retryAfterSeconds?: number
      fieldErrors?: Record<string, string[]>
    },
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.title = options?.title
    this.detail = options?.detail
    this.retryAfterSeconds = options?.retryAfterSeconds
    this.fieldErrors = options?.fieldErrors
  }
}

export function getStoredTokens(): AuthTokens | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<AuthTokens>
    if (
      typeof parsed.accessToken !== 'string' ||
      typeof parsed.refreshToken !== 'string'
    ) {
      return null
    }
    return parsed as AuthTokens
  } catch {
    return null
  }
}

export function saveTokens(tokens: AuthTokens): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tokens))
}

export function clearTokens(): void {
  localStorage.removeItem(STORAGE_KEY)
}

interface ProblemDetailsBody {
  title?: string
  detail?: string
  errors?: Record<string, string[]>
}

async function parseErrorResponse(response: Response): Promise<ApiError> {
  const retryAfterHeader = response.headers.get('Retry-After')
  const retryAfterSeconds = retryAfterHeader ? Number(retryAfterHeader) : undefined

  let body: ProblemDetailsBody | null = null
  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('json')) {
    try {
      body = (await response.json()) as ProblemDetailsBody
    } catch {
      body = null
    }
  }

  let message = body?.detail || body?.title || ''

  if (!message && body?.errors) {
    const firstFieldErrors = Object.values(body.errors).find(list => list.length > 0)
    if (firstFieldErrors?.[0]) {
      message = firstFieldErrors[0]
    }
  }

  if (!message) {
    if (response.status === 429) {
      message = retryAfterSeconds
        ? `Too many attempts. Please wait ${retryAfterSeconds} seconds and try again.`
        : 'Too many attempts. Please wait a moment and try again.'
    } else if (response.status >= 500) {
      message = 'The server encountered an error. Please try again.'
    } else {
      message = `Request failed (${response.status}).`
    }
  }

  return new ApiError(message, response.status, {
    title: body?.title,
    detail: body?.detail,
    retryAfterSeconds: Number.isFinite(retryAfterSeconds) ? retryAfterSeconds : undefined,
    fieldErrors: body?.errors,
  })
}

let inFlightRefresh: Promise<AuthTokens | null> | null = null
let onUnauthorizedCallback: (() => void) | null = null

export function setOnUnauthorizedHandler(handler: (() => void) | null): void {
  onUnauthorizedCallback = handler
}

async function performTokenRefresh(): Promise<AuthTokens | null> {
  const current = getStoredTokens()
  if (!current?.refreshToken) {
    clearTokens()
    return null
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: current.refreshToken }),
    })

    if (!response.ok) {
      clearTokens()
      return null
    }

    const nextTokens = (await response.json()) as AuthTokens
    saveTokens(nextTokens)
    return nextTokens
  } catch {
    return null
  }
}

export function refreshAccessToken(): Promise<AuthTokens | null> {
  if (!inFlightRefresh) {
    inFlightRefresh = performTokenRefresh().finally(() => {
      inFlightRefresh = null
    })
  }
  return inFlightRefresh
}

export interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown
  auth?: boolean
  retryOnUnauthorized?: boolean
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { body, auth = false, retryOnUnauthorized = true, headers, ...rest } = options
  const requestHeaders = new Headers(headers)

  if (body !== undefined && !requestHeaders.has('Content-Type')) {
    requestHeaders.set('Content-Type', 'application/json')
  }

  if (auth) {
    const tokens = getStoredTokens()
    if (tokens?.accessToken) {
      requestHeaders.set('Authorization', `Bearer ${tokens.accessToken}`)
    }
  }

  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(
      'Unable to reach the PesaHop API. Make sure the backend is running on ' + API_BASE_URL,
      0,
    )
  }

  if (response.status === 401 && auth && retryOnUnauthorized) {
    const refreshed = await refreshAccessToken()
    if (refreshed) {
      return apiRequest<T>(path, {
        ...options,
        retryOnUnauthorized: false,
      })
    }

    onUnauthorizedCallback?.()
  }

  if (!response.ok) {
    throw await parseErrorResponse(response)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return (await response.json()) as T
}
