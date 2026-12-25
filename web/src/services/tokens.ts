import { apiRequest } from './api'

export type TokenEntryType =
  | 'WelcomeBonus'
  | 'Purchase'
  | 'Usage'
  | 'Refund'
  | 'Adjustment'

export interface TokenAccountSummaryDto {
  balance: number
  totalAwarded: number
  totalPurchased: number
  totalConsumed: number
  totalRefunded: number
  pricePerTokenKes: number
  lowBalanceThreshold: number
  updatedAt: string
}

export interface TokenLedgerEntryDto {
  id: string
  reference: string
  type: TokenEntryType | string
  amount: number
  balanceAfter: number
  description: string
  status: string
  createdAt: string
}

export interface MerchantTokensResponse {
  account: TokenAccountSummaryDto
  items: TokenLedgerEntryDto[]
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
}

export function fetchMerchantTokens(params: {
  page?: number
  pageSize?: number
  search?: string
  type?: string
} = {}): Promise<MerchantTokensResponse> {
  const qs = new URLSearchParams()
  qs.set('page', String(params.page ?? 1))
  qs.set('pageSize', String(params.pageSize ?? 20))
  if (params.search?.trim()) qs.set('search', params.search.trim())
  if (params.type && params.type !== 'All') qs.set('type', params.type)

  return apiRequest<MerchantTokensResponse>(`/api/v1/tokens?${qs.toString()}`, {
    method: 'GET',
    auth: true,
  })
}

export function purchaseDemoTokens(
  amount: number,
  idempotencyKey?: string,
): Promise<TokenAccountSummaryDto> {
  return apiRequest<TokenAccountSummaryDto>('/api/v1/tokens/purchase', {
    method: 'POST',
    auth: true,
    body: {
      amount,
      idempotencyKey: idempotencyKey ?? crypto.randomUUID(),
    },
  })
}

export function simulateTokenUsage(
  description: string,
): Promise<TokenAccountSummaryDto> {
  return apiRequest<TokenAccountSummaryDto>('/api/v1/tokens/usage/simulate', {
    method: 'POST',
    auth: true,
    body: { description },
  })
}

export function simulateTokenRefund(): Promise<TokenAccountSummaryDto> {
  return apiRequest<TokenAccountSummaryDto>('/api/v1/tokens/refund/simulate', {
    method: 'POST',
    auth: true,
  })
}
