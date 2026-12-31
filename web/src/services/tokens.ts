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

export function purchaseTokensWithWallet(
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

export interface PurchaseTokensMpesaResponse {
  transactionId: string
  reference: string
  providerReference?: string | null
  checkoutRequestId?: string | null
  status: 'Pending' | 'Successful' | 'Failed' | string
  tokenQuantity: number
  unitPriceKes: number
  amount: number
  phoneNumber: string
  message: string
}

export interface TokenPurchaseStatusResponse {
  reference: string
  status: 'Pending' | 'Successful' | 'Failed' | string
  tokenQuantity: number
  amount: number
  mpesaReceipt?: string | null
  failureReason?: string | null
  updatedAt: string
  newTokenBalance?: number | null
}

export function purchaseTokensWithMpesa(
  amount: number,
  phoneNumber: string,
): Promise<PurchaseTokensMpesaResponse> {
  return apiRequest<PurchaseTokensMpesaResponse>('/api/v1/tokens/purchase/mpesa', {
    method: 'POST',
    auth: true,
    body: { amount, phoneNumber },
  })
}

export function fetchTokenPurchaseStatus(
  reference: string,
): Promise<TokenPurchaseStatusResponse> {
  return apiRequest<TokenPurchaseStatusResponse>(
    `/api/v1/tokens/purchase/${encodeURIComponent(reference)}/status`,
    { method: 'GET', auth: true },
  )
}
