import { apiRequest } from './api'

export interface DailyCollectionPointDto {
  label: string
  date: string
  amount: number
  transactions: number
}

export interface ChannelBreakdownDto {
  channel: string
  count: number
  volume: number
  percentage: number
}

export interface RecentMerchantTransactionDto {
  id: string
  reference: string
  customerName: string
  method: string
  amount: number
  status: string
  createdAt: string
}

export interface MerchantOverviewResponse {
  periodDays: number
  totalCollected: number
  availableBalance: number
  pendingCollections: number
  pendingPaymentsCount: number
  tokenBalance: number
  tokenPriceKes: number
  successfulPaymentsCount: number
  collectionSeries: DailyCollectionPointDto[]
  channels: ChannelBreakdownDto[]
  recentTransactions: RecentMerchantTransactionDto[]
}

export function fetchMerchantOverview(days: 7 | 30 | 90 = 7): Promise<MerchantOverviewResponse> {
  return apiRequest<MerchantOverviewResponse>(`/api/v1/dashboard/overview?days=${days}`, {
    method: 'GET',
    auth: true,
  })
}
