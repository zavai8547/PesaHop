import { apiRequest } from './api'

export type WalletStatus = 'Active' | 'Frozen' | 'Restricted'
export type WithdrawalMethod = 'M-Pesa' | 'Bank'
export type WithdrawalStatus =
  | 'Pending'
  | 'Approved'
  | 'Processing'
  | 'Paid'
  | 'Rejected'
  | 'Failed'

export interface WalletSummaryDto {
  merchantId: string
  currency: string
  availableBalance: number
  pendingBalance: number
  totalCredited: number
  totalWithdrawn: number
  totalFeesPaid: number
  withdrawalsThisMonth: number
  status: WalletStatus | string
  version: number
  updatedAt: string
}

export interface WalletLedgerEntryDto {
  id: string
  reference: string
  type: 'Credit' | 'Debit' | 'Hold' | 'Release' | 'Fee' | 'Reversal' | 'Adjustment' | string
  direction: 'Credit' | 'Debit' | string
  amount: number
  availableDelta: number
  pendingDelta: number
  availableAfter: number
  pendingAfter: number
  description: string
  status: string
  sourceType: string
  sourceId?: string | null
  createdAt: string
}

export interface MerchantWalletResponse {
  wallet: WalletSummaryDto
  items: WalletLedgerEntryDto[]
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
}

export interface WithdrawalLimitsDto {
  minAmount: number
  maxSingleAmount: number
  dailyLimit: number
  usedToday: number
  remainingToday: number
  maxOpenWithdrawals: number
  currentOpenWithdrawals: number
}

export interface WithdrawalDto {
  id: string
  reference: string
  merchantId: string
  amount: number
  fee: number
  netAmount: number
  currency: string
  method: WithdrawalMethod | string
  accountName: string
  destination: string
  status: WithdrawalStatus | string
  reviewNote?: string | null
  providerReference?: string | null
  reviewedAt?: string | null
  paidAt?: string | null
  failedAt?: string | null
  createdAt: string
  updatedAt: string
}

export interface WithdrawalSummaryDto {
  totalCount: number
  pendingCount: number
  approvedCount: number
  processingCount: number
  paidCount: number
  rejectedCount: number
  failedCount: number
  totalRequested: number
  totalPaid: number
  pendingAmount: number
}

export interface PagedWithdrawalsResponse {
  items: WithdrawalDto[]
  summary: WithdrawalSummaryDto
  limits: WithdrawalLimitsDto | null
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
}

export interface WithdrawalFeeQuoteDto {
  amount: number
  method: WithdrawalMethod | string
  fee: number
  netAmount: number
  currency: string
}

export interface CreateWithdrawalPayload {
  amount: number
  method: WithdrawalMethod
  accountName: string
  destination: string
  idempotencyKey: string
}

export function fetchMerchantWallet(params: {
  page?: number
  pageSize?: number
  search?: string
  direction?: string
  type?: string
} = {}): Promise<MerchantWalletResponse> {
  const qs = new URLSearchParams()
  qs.set('page', String(params.page ?? 1))
  qs.set('pageSize', String(params.pageSize ?? 20))
  if (params.search?.trim()) qs.set('search', params.search.trim())
  if (params.direction && params.direction !== 'All') qs.set('direction', params.direction)
  if (params.type && params.type !== 'All') qs.set('type', params.type)

  return apiRequest<MerchantWalletResponse>(`/api/v1/wallet?${qs.toString()}`, {
    method: 'GET',
    auth: true,
  })
}

export function demoCreditWallet(
  amount: number,
  description?: string,
  idempotencyKey?: string,
): Promise<WalletSummaryDto> {
  return apiRequest<WalletSummaryDto>('/api/v1/wallet/demo-credit', {
    method: 'POST',
    auth: true,
    body: {
      amount,
      description,
      idempotencyKey: idempotencyKey ?? crypto.randomUUID(),
    },
  })
}

export function fetchWithdrawalQuote(
  amount: number,
  method: WithdrawalMethod,
): Promise<WithdrawalFeeQuoteDto> {
  const qs = new URLSearchParams({
    amount: String(amount),
    method,
  })
  return apiRequest<WithdrawalFeeQuoteDto>(`/api/v1/withdrawals/quote?${qs.toString()}`, {
    method: 'GET',
    auth: true,
  })
}

export function fetchMerchantWithdrawals(params: {
  page?: number
  pageSize?: number
  search?: string
  status?: string
} = {}): Promise<PagedWithdrawalsResponse> {
  const qs = new URLSearchParams()
  qs.set('page', String(params.page ?? 1))
  qs.set('pageSize', String(params.pageSize ?? 20))
  if (params.search?.trim()) qs.set('search', params.search.trim())
  if (params.status && params.status !== 'All') qs.set('status', params.status)

  return apiRequest<PagedWithdrawalsResponse>(`/api/v1/withdrawals?${qs.toString()}`, {
    method: 'GET',
    auth: true,
  })
}

export function createWithdrawal(
  payload: CreateWithdrawalPayload,
): Promise<WithdrawalDto> {
  return apiRequest<WithdrawalDto>('/api/v1/withdrawals', {
    method: 'POST',
    auth: true,
    headers: {
      'Idempotency-Key': payload.idempotencyKey,
    },
    body: payload,
  })
}
