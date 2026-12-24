import { apiRequest } from '../api'
import type { MerchantStatus, PaymentMethod, TransactionStatus } from '../../types/admin'

export interface AdminMerchantDto {
  id: string
  businessName: string
  ownerName: string
  email: string
  phone: string
  country: string
  status: MerchantStatus
  createdAt: string
  lastLoginAt?: string | null
  totalTransactions: number
  totalVolume: number
}

export interface AdminMerchantSummaryDto {
  totalCount: number
  activeCount: number
  pendingCount: number
  suspendedCount: number
}

export interface PagedAdminMerchants {
  items: AdminMerchantDto[]
  summary: AdminMerchantSummaryDto
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
}

export interface AdminTransactionDto {
  id: string
  reference: string
  merchantId: string
  merchantName: string
  customerName: string
  customerPhone: string
  amount: number
  fee: number
  method: PaymentMethod
  status: TransactionStatus
  source: string
  description: string
  createdAt: string
}

export interface AdminTransactionSummaryDto {
  totalCount: number
  successfulVolume: number
  successfulCount: number
  pendingCount: number
  failedCount: number
  reversedCount: number
}

export interface PagedAdminTransactions {
  items: AdminTransactionDto[]
  summary: AdminTransactionSummaryDto
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
}

export interface PlatformSettingsDto {
  platformName: string
  supportEmail: string
  timezone: string
  maintenanceMode: boolean
  newMerchantRegistration: boolean
  adminMfaRequired: boolean
  loginAlerts: boolean
  updatedByUserId?: string | null
  updatedAt: string
}

export interface UpdatePlatformSettingsPayload {
  platformName: string
  supportEmail: string
  timezone: string
  maintenanceMode: boolean
  newMerchantRegistration: boolean
  adminMfaRequired: boolean
  loginAlerts: boolean
}

export function fetchAdminMerchants(params: {
  page?: number
  pageSize?: number
  search?: string
  status?: string
} = {}): Promise<PagedAdminMerchants> {
  const qs = new URLSearchParams()
  qs.set('page', String(params.page ?? 1))
  qs.set('pageSize', String(params.pageSize ?? 20))
  if (params.search?.trim()) qs.set('search', params.search.trim())
  if (params.status && params.status !== 'All') qs.set('status', params.status)

  return apiRequest<PagedAdminMerchants>(`/api/v1/admin/merchants?${qs.toString()}`, {
    method: 'GET',
    auth: true,
  })
}

export function updateAdminMerchantStatus(
  id: string,
  status: MerchantStatus,
): Promise<AdminMerchantDto> {
  return apiRequest<AdminMerchantDto>(`/api/v1/admin/merchants/${id}/status`, {
    method: 'PATCH',
    auth: true,
    body: { status },
  })
}

export function fetchAdminTransactions(params: {
  page?: number
  pageSize?: number
  search?: string
  status?: string
  method?: string
  merchantId?: string
} = {}): Promise<PagedAdminTransactions> {
  const qs = new URLSearchParams()
  qs.set('page', String(params.page ?? 1))
  qs.set('pageSize', String(params.pageSize ?? 20))
  if (params.search?.trim()) qs.set('search', params.search.trim())
  if (params.status && params.status !== 'All') qs.set('status', params.status)
  if (params.method && params.method !== 'All') qs.set('method', params.method)
  if (params.merchantId) qs.set('merchantId', params.merchantId)

  return apiRequest<PagedAdminTransactions>(`/api/v1/admin/transactions?${qs.toString()}`, {
    method: 'GET',
    auth: true,
  })
}

export function fetchPlatformSettings(): Promise<PlatformSettingsDto> {
  return apiRequest<PlatformSettingsDto>('/api/v1/admin/settings', {
    method: 'GET',
    auth: true,
  })
}

export function updatePlatformSettings(
  payload: UpdatePlatformSettingsPayload,
): Promise<PlatformSettingsDto> {
  return apiRequest<PlatformSettingsDto>('/api/v1/admin/settings', {
    method: 'PUT',
    auth: true,
    body: payload,
  })
}

export function resetPlatformSettings(): Promise<PlatformSettingsDto> {
  return apiRequest<PlatformSettingsDto>('/api/v1/admin/settings/reset', {
    method: 'POST',
    auth: true,
  })
}
