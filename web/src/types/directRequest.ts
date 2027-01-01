export interface DirectRequest {
  id: string
  transactionId: string
  transactionReference: string
  customerName: string
  phoneNumber: string
  amount: number
  description: string
  status: 'Pending' | 'Successful' | 'Failed'
  createdAt: string
  mpesaReceipt?: string | null
  providerReference?: string | null
  failureReason?: string | null
  fee?: number
}

export interface DirectRequestSummary {
  totalCount: number
  pendingCount: number
  successfulCount: number
  failedCount: number
}

export interface PagedDirectRequests {
  items: DirectRequest[]
  summary: DirectRequestSummary
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
}
