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

export interface AdminSupportTicketSummaryDto {
  id: string
  reference: string
  merchantId: string
  merchantName: string
  merchantEmail: string
  subject: string
  category: string
  priority: 'Low' | 'Normal' | 'High' | string
  status: 'Open' | 'In Review' | 'Resolved' | 'Closed' | string
  messageCount: number
  createdAt: string
  updatedAt: string
}

export interface AdminSupportStatusCountsDto {
  totalCount: number
  openCount: number
  inReviewCount: number
  resolvedCount: number
  closedCount: number
}

export interface PagedAdminSupportTickets {
  items: AdminSupportTicketSummaryDto[]
  summary: AdminSupportStatusCountsDto
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
}

export interface AdminSupportMessageDto {
  id: string
  authorType: 'Merchant' | 'Support' | string
  body: string
  createdAt: string
}

export interface AdminSupportTicketDetailDto {
  ticket: AdminSupportTicketSummaryDto
  messages: AdminSupportMessageDto[]
}

export interface AdminSupportAnalyticsDto {
  periodDays: number
  counts: AdminSupportStatusCountsDto
  resolutionRatePercent: number
  averageMessagesPerTicket: number
  byCategory: { category: string; count: number }[]
  byPriority: { priority: string; count: number }[]
  dailyTrend: { date: string; created: number; resolved: number }[]
}

export function fetchAdminSupportTickets(params: {
  page?: number
  pageSize?: number
  search?: string
  status?: string
  category?: string
  priority?: string
} = {}): Promise<PagedAdminSupportTickets> {
  const qs = new URLSearchParams()
  qs.set('page', String(params.page ?? 1))
  qs.set('pageSize', String(params.pageSize ?? 20))
  if (params.search?.trim()) qs.set('search', params.search.trim())
  if (params.status && params.status !== 'All') qs.set('status', params.status)
  if (params.category && params.category !== 'All') qs.set('category', params.category)
  if (params.priority && params.priority !== 'All') qs.set('priority', params.priority)

  return apiRequest<PagedAdminSupportTickets>(`/api/v1/admin/support/tickets?${qs.toString()}`, {
    method: 'GET',
    auth: true,
  })
}

export function fetchAdminSupportTicketById(id: string): Promise<AdminSupportTicketDetailDto> {
  return apiRequest<AdminSupportTicketDetailDto>(`/api/v1/admin/support/tickets/${id}`, {
    method: 'GET',
    auth: true,
  })
}

export function updateAdminSupportTicket(
  id: string,
  payload: { status?: string; priority?: string },
): Promise<AdminSupportTicketDetailDto> {
  return apiRequest<AdminSupportTicketDetailDto>(`/api/v1/admin/support/tickets/${id}`, {
    method: 'PATCH',
    auth: true,
    body: payload,
  })
}

export function replyToAdminSupportTicket(
  id: string,
  message: string,
): Promise<AdminSupportTicketDetailDto> {
  return apiRequest<AdminSupportTicketDetailDto>(`/api/v1/admin/support/tickets/${id}/messages`, {
    method: 'POST',
    auth: true,
    body: { message },
  })
}

export function fetchAdminSupportAnalytics(days = 30): Promise<AdminSupportAnalyticsDto> {
  return apiRequest<AdminSupportAnalyticsDto>(`/api/v1/admin/support/analytics?days=${days}`, {
    method: 'GET',
    auth: true,
  })
}

export type AdminUserRole =
  | 'SuperAdmin'
  | 'Admin'
  | 'FinanceAdmin'
  | 'SupportAdmin'
  | 'ComplianceAdmin'
  | 'TechnicalAdmin'

export interface AdminUserDto {
  id: string
  fullName: string
  email: string
  phoneNumber: string
  role: AdminUserRole | string
  status: 'Active' | 'Suspended' | string
  createdAt: string
  lastLoginAt?: string | null
}

export interface AdminUsersSummaryDto {
  totalCount: number
  activeCount: number
  suspendedCount: number
  superAdminCount: number
}

export interface PagedAdminUsers {
  items: AdminUserDto[]
  summary: AdminUsersSummaryDto
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
}

export interface CreateAdminUserPayload {
  fullName: string
  email: string
  phoneNumber: string
  role: AdminUserRole
  password: string
}

export function fetchAdminUsers(params: {
  page?: number
  pageSize?: number
  search?: string
  role?: string
  status?: string
} = {}): Promise<PagedAdminUsers> {
  const qs = new URLSearchParams()
  qs.set('page', String(params.page ?? 1))
  qs.set('pageSize', String(params.pageSize ?? 20))
  if (params.search?.trim()) qs.set('search', params.search.trim())
  if (params.role && params.role !== 'All') qs.set('role', params.role)
  if (params.status && params.status !== 'All') qs.set('status', params.status)

  return apiRequest<PagedAdminUsers>(`/api/v1/admin/users?${qs.toString()}`, {
    method: 'GET',
    auth: true,
  })
}

export function createAdminUser(payload: CreateAdminUserPayload): Promise<AdminUserDto> {
  return apiRequest<AdminUserDto>('/api/v1/admin/users', {
    method: 'POST',
    auth: true,
    body: payload,
  })
}

export function updateAdminUserRole(id: string, role: AdminUserRole): Promise<AdminUserDto> {
  return apiRequest<AdminUserDto>(`/api/v1/admin/users/${id}/role`, {
    method: 'PATCH',
    auth: true,
    body: { role },
  })
}

export function updateAdminUserStatus(
  id: string,
  status: 'Active' | 'Suspended',
): Promise<AdminUserDto> {
  return apiRequest<AdminUserDto>(`/api/v1/admin/users/${id}/status`, {
    method: 'PATCH',
    auth: true,
    body: { status },
  })
}

export interface AdminTokenAccountDto {
  merchantId: string
  merchantName: string
  merchantEmail: string
  balance: number
  totalAwarded: number
  totalPurchased: number
  totalConsumed: number
  totalRefunded: number
  updatedAt: string
}

export interface AdminTokensSummaryDto {
  totalAccounts: number
  totalBalance: number
  totalAwarded: number
  totalPurchased: number
  totalConsumed: number
}

export interface PagedAdminTokenAccounts {
  items: AdminTokenAccountDto[]
  summary: AdminTokensSummaryDto
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
}

export interface AdminTokenActivityDto {
  id: string
  merchantId: string
  merchantName: string
  reference: string
  type: 'WelcomeBonus' | 'Purchase' | 'Usage' | 'Refund' | 'Adjustment' | string
  amount: number
  balanceAfter: number
  description: string
  status: string
  createdByUserId?: string | null
  createdAt: string
}

export interface PagedAdminTokenActivity {
  items: AdminTokenActivityDto[]
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
}

export interface AdjustAdminTokensPayload {
  amount: number
  reason: string
  idempotencyKey?: string
}

export function fetchAdminTokenAccounts(params: {
  page?: number
  pageSize?: number
  search?: string
} = {}): Promise<PagedAdminTokenAccounts> {
  const qs = new URLSearchParams()
  qs.set('page', String(params.page ?? 1))
  qs.set('pageSize', String(params.pageSize ?? 20))
  if (params.search?.trim()) qs.set('search', params.search.trim())

  return apiRequest<PagedAdminTokenAccounts>(`/api/v1/admin/tokens?${qs.toString()}`, {
    method: 'GET',
    auth: true,
  })
}

export function fetchAdminTokenActivity(params: {
  page?: number
  pageSize?: number
  search?: string
  type?: string
  merchantId?: string
} = {}): Promise<PagedAdminTokenActivity> {
  const qs = new URLSearchParams()
  qs.set('page', String(params.page ?? 1))
  qs.set('pageSize', String(params.pageSize ?? 20))
  if (params.search?.trim()) qs.set('search', params.search.trim())
  if (params.type && params.type !== 'All') qs.set('type', params.type)
  if (params.merchantId) qs.set('merchantId', params.merchantId)

  return apiRequest<PagedAdminTokenActivity>(`/api/v1/admin/tokens/activity?${qs.toString()}`, {
    method: 'GET',
    auth: true,
  })
}

export function adjustAdminMerchantTokens(
  merchantId: string,
  payload: AdjustAdminTokensPayload,
): Promise<AdminTokenAccountDto> {
  return apiRequest<AdminTokenAccountDto>(`/api/v1/admin/tokens/${merchantId}/adjust`, {
    method: 'POST',
    auth: true,
    body: {
      ...payload,
      idempotencyKey: payload.idempotencyKey ?? crypto.randomUUID(),
    },
  })
}

export interface AdminWalletDto {
  merchantId: string
  merchantName: string
  merchantEmail: string
  currency: string
  availableBalance: number
  pendingBalance: number
  totalCredited: number
  totalWithdrawn: number
  totalFeesPaid: number
  status: 'Active' | 'Frozen' | 'Restricted' | string
  version: number
  updatedAt: string
}

export interface AdminWalletsSummaryDto {
  totalWallets: number
  totalAvailable: number
  totalPending: number
  totalCredited: number
  totalWithdrawn: number
  frozenCount: number
  restrictedCount: number
}

export interface PagedAdminWallets {
  items: AdminWalletDto[]
  summary: AdminWalletsSummaryDto
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
}

export interface AdminWalletLedgerEntryDto {
  id: string
  reference: string
  type: string
  direction: string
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

export interface AdminWalletDetailDto {
  wallet: AdminWalletDto
  recentEntries: AdminWalletLedgerEntryDto[]
}

export interface WalletReconciliationDto {
  merchantId: string
  recordedAvailable: number
  ledgerAvailable: number
  availableDiscrepancy: number
  recordedPending: number
  ledgerPending: number
  pendingDiscrepancy: number
  ledgerEntryCount: number
  isBalanced: boolean
  checkedAt: string
}

export interface AdminWithdrawalDto {
  id: string
  reference: string
  merchantId: string
  merchantName: string
  merchantEmail: string
  amount: number
  fee: number
  netAmount: number
  currency: string
  method: 'M-Pesa' | 'Bank' | string
  accountName: string
  destination: string
  status: 'Pending' | 'Approved' | 'Processing' | 'Paid' | 'Rejected' | 'Failed' | string
  reviewNote?: string | null
  providerReference?: string | null
  reviewedByUserId?: string | null
  reviewedAt?: string | null
  paidByUserId?: string | null
  paidAt?: string | null
  failedAt?: string | null
  createdAt: string
  updatedAt: string
}

export interface AdminWithdrawalSummaryDto {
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

export interface PagedAdminWithdrawals {
  items: AdminWithdrawalDto[]
  summary: AdminWithdrawalSummaryDto
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
}

export function fetchAdminWallets(params: {
  page?: number
  pageSize?: number
  search?: string
  status?: string
} = {}): Promise<PagedAdminWallets> {
  const qs = new URLSearchParams()
  qs.set('page', String(params.page ?? 1))
  qs.set('pageSize', String(params.pageSize ?? 20))
  if (params.search?.trim()) qs.set('search', params.search.trim())
  if (params.status && params.status !== 'All') qs.set('status', params.status)

  return apiRequest<PagedAdminWallets>(`/api/v1/admin/wallets?${qs.toString()}`, {
    method: 'GET',
    auth: true,
  })
}

export function fetchAdminWalletDetail(merchantId: string): Promise<AdminWalletDetailDto> {
  return apiRequest<AdminWalletDetailDto>(`/api/v1/admin/wallets/${merchantId}`, {
    method: 'GET',
    auth: true,
  })
}

export function reconcileAdminWallet(merchantId: string): Promise<WalletReconciliationDto> {
  return apiRequest<WalletReconciliationDto>(`/api/v1/admin/wallets/${merchantId}/reconcile`, {
    method: 'GET',
    auth: true,
  })
}

export function updateAdminWalletStatus(
  merchantId: string,
  status: 'Active' | 'Frozen' | 'Restricted',
  reason: string,
): Promise<AdminWalletDto> {
  return apiRequest<AdminWalletDto>(`/api/v1/admin/wallets/${merchantId}/status`, {
    method: 'PATCH',
    auth: true,
    body: { status, reason },
  })
}

export function adjustAdminMerchantWallet(
  merchantId: string,
  payload: { amount: number; reason: string; idempotencyKey?: string },
): Promise<AdminWalletDto> {
  return apiRequest<AdminWalletDto>(`/api/v1/admin/wallets/${merchantId}/adjust`, {
    method: 'POST',
    auth: true,
    body: {
      ...payload,
      idempotencyKey: payload.idempotencyKey ?? crypto.randomUUID(),
    },
  })
}

export function fetchAdminWithdrawals(params: {
  page?: number
  pageSize?: number
  search?: string
  status?: string
  merchantId?: string
} = {}): Promise<PagedAdminWithdrawals> {
  const qs = new URLSearchParams()
  qs.set('page', String(params.page ?? 1))
  qs.set('pageSize', String(params.pageSize ?? 20))
  if (params.search?.trim()) qs.set('search', params.search.trim())
  if (params.status && params.status !== 'All') qs.set('status', params.status)
  if (params.merchantId) qs.set('merchantId', params.merchantId)

  return apiRequest<PagedAdminWithdrawals>(`/api/v1/admin/withdrawals?${qs.toString()}`, {
    method: 'GET',
    auth: true,
  })
}

export function reviewAdminWithdrawal(
  id: string,
  payload: {
    status: 'Approved' | 'Processing' | 'Paid' | 'Rejected' | 'Failed'
    reviewNote?: string
    providerReference?: string
  },
): Promise<AdminWithdrawalDto> {
  return apiRequest<AdminWithdrawalDto>(`/api/v1/admin/withdrawals/${id}/review`, {
    method: 'POST',
    auth: true,
    body: payload,
  })
}

export interface DailyCollectionPointDto {
  label: string
  date: string
  amount: number
  transactions: number
}

export interface AdminStatusBreakdownDto {
  status: string
  count: number
  percentage: number
}

export interface RecentAdminTransactionDto {
  id: string
  reference: string
  merchantName: string
  method: string
  amount: number
  status: string
  createdAt: string
}

export interface AdminOverviewDto {
  periodDays: number
  totalMerchants: number
  activeMerchants: number
  totalCollections: number
  totalTransactions: number
  pendingWithdrawalsCount: number
  pendingWithdrawalsAmount: number
  openSupportTickets: number
  totalTokenBalance: number
  collectionSeries: DailyCollectionPointDto[]
  statusHealth: AdminStatusBreakdownDto[]
  recentTransactions: RecentAdminTransactionDto[]
}

export interface AdminReportPointDto {
  period: string
  volume: number
  transactions: number
  successfulCount: number
  successfulVolume: number
}

export interface AdminReportsDto {
  periodDays: number
  totalVolume: number
  totalTransactions: number
  successfulVolume: number
  successfulTransactions: number
  totalFeesCollected: number
  totalWithdrawalsPaid: number
  breakdown: AdminReportPointDto[]
}

export interface FeeProfileDto {
  name: string
  collectionFeeEnabled: boolean
  percentageFee: number
  fixedFeeKes: number
  tokenPriceKes: number
  collectorPaysFees: boolean
  updatedByUserId?: string | null
  updatedAt: string
}

export interface UpdateFeeProfilePayload {
  name: string
  collectionFeeEnabled: boolean
  percentageFee: number
  fixedFeeKes: number
  tokenPriceKes: number
  collectorPaysFees: boolean
}

export interface WithdrawalFeeBandDto {
  id: number
  method: 'M-Pesa' | 'Bank' | string
  minAmount: number
  maxAmount: number
  providerCost: number
  platformFee: number
  totalFee: number
  isActive: boolean
  updatedAt: string
}

export interface WithdrawalFeeBandInput {
  method: 'M-Pesa' | 'Bank'
  minAmount: number
  maxAmount: number
  providerCost: number
  platformFee: number
  isActive: boolean
}

export interface AuditLogDto {
  id: string
  actorUserId?: string | null
  actorEmail: string
  actorRole: string
  action: string
  resourceType: string
  resourceId: string
  details: string
  ipAddress: string
  result: 'Success' | 'Denied' | string
  createdAt: string
}

export interface PagedAuditLogsDto {
  items: AuditLogDto[]
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
}

export function fetchAdminOverview(days: 7 | 30 | 90 = 7): Promise<AdminOverviewDto> {
  return apiRequest<AdminOverviewDto>(`/api/v1/admin/overview?days=${days}`, {
    method: 'GET',
    auth: true,
  })
}

export function fetchAdminReports(days: 7 | 30 | 90 = 30): Promise<AdminReportsDto> {
  return apiRequest<AdminReportsDto>(`/api/v1/admin/reports?days=${days}`, {
    method: 'GET',
    auth: true,
  })
}

export function fetchAdminPricing(): Promise<FeeProfileDto> {
  return apiRequest<FeeProfileDto>('/api/v1/admin/pricing', {
    method: 'GET',
    auth: true,
  })
}

export function updateAdminPricing(payload: UpdateFeeProfilePayload): Promise<FeeProfileDto> {
  return apiRequest<FeeProfileDto>('/api/v1/admin/pricing', {
    method: 'PUT',
    auth: true,
    body: payload,
  })
}

export function fetchWithdrawalFeeBands(): Promise<WithdrawalFeeBandDto[]> {
  return apiRequest<WithdrawalFeeBandDto[]>('/api/v1/admin/pricing/withdrawal-bands', {
    method: 'GET',
    auth: true,
  })
}

export function updateWithdrawalFeeBands(
  bands: WithdrawalFeeBandInput[],
): Promise<WithdrawalFeeBandDto[]> {
  return apiRequest<WithdrawalFeeBandDto[]>('/api/v1/admin/pricing/withdrawal-bands', {
    method: 'PUT',
    auth: true,
    body: { bands },
  })
}

export function fetchAdminAuditLogs(params: {
  page?: number
  pageSize?: number
  search?: string
  result?: string
} = {}): Promise<PagedAuditLogsDto> {
  const qs = new URLSearchParams()
  qs.set('page', String(params.page ?? 1))
  qs.set('pageSize', String(params.pageSize ?? 20))
  if (params.search?.trim()) qs.set('search', params.search.trim())
  if (params.result && params.result !== 'All') qs.set('result', params.result)

  return apiRequest<PagedAuditLogsDto>(`/api/v1/admin/audit-logs?${qs.toString()}`, {
    method: 'GET',
    auth: true,
  })
}

export type AdminAnnouncementType = 'Information' | 'Success' | 'Warning' | 'Critical'
export type AdminAnnouncementAudience =
  | 'AllMerchants'
  | 'ActiveMerchants'
  | 'VerifiedMerchants'
  | 'NewMerchants'
export type AdminAnnouncementStatus = 'Live' | 'Scheduled' | 'Draft' | 'Expired'

export interface AdminAnnouncementDto {
  id: string
  title: string
  message: string
  type: AdminAnnouncementType
  isPublished: boolean
  isDismissible: boolean
  targetAudience: AdminAnnouncementAudience
  startsAt?: string | null
  expiresAt?: string | null
  createdBy: string
  createdByName: string
  createdAt: string
  updatedAt: string
  dismissalsCount: number
  computedStatus: AdminAnnouncementStatus
}

export interface PagedAdminAnnouncementsDto {
  items: AdminAnnouncementDto[]
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
}

export interface SaveAdminAnnouncementPayload {
  title: string
  message: string
  type: AdminAnnouncementType
  isPublished: boolean
  isDismissible: boolean
  targetAudience: AdminAnnouncementAudience
  startsAt?: string | null
  expiresAt?: string | null
}

export function fetchAdminAnnouncements(params: {
  page?: number
  pageSize?: number
  search?: string
  type?: string
  isPublished?: boolean | null
} = {}): Promise<PagedAdminAnnouncementsDto> {
  const qs = new URLSearchParams()
  qs.set('page', String(params.page ?? 1))
  qs.set('pageSize', String(params.pageSize ?? 20))
  if (params.search?.trim()) qs.set('search', params.search.trim())
  if (params.type && params.type !== 'All') qs.set('type', params.type)
  if (typeof params.isPublished === 'boolean') qs.set('isPublished', String(params.isPublished))

  return apiRequest<PagedAdminAnnouncementsDto>(`/api/v1/admin/announcements?${qs.toString()}`, {
    method: 'GET',
    auth: true,
  })
}

export function createAdminAnnouncement(
  payload: SaveAdminAnnouncementPayload,
): Promise<AdminAnnouncementDto> {
  return apiRequest<AdminAnnouncementDto>('/api/v1/admin/announcements', {
    method: 'POST',
    auth: true,
    body: payload,
  })
}

export function updateAdminAnnouncement(
  id: string,
  payload: SaveAdminAnnouncementPayload,
): Promise<AdminAnnouncementDto> {
  return apiRequest<AdminAnnouncementDto>(`/api/v1/admin/announcements/${id}`, {
    method: 'PUT',
    auth: true,
    body: payload,
  })
}

export function toggleAdminAnnouncementPublish(
  id: string,
  isPublished: boolean,
): Promise<AdminAnnouncementDto> {
  return apiRequest<AdminAnnouncementDto>(`/api/v1/admin/announcements/${id}/publish`, {
    method: 'PATCH',
    auth: true,
    body: { isPublished },
  })
}

export function deleteAdminAnnouncement(id: string): Promise<void> {
  return apiRequest<void>(`/api/v1/admin/announcements/${id}`, {
    method: 'DELETE',
    auth: true,
  })
}
