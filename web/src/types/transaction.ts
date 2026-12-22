export interface Transaction {
  id: string
  reference: string
  directRequestId?: string | null
  paymentLinkId?: string | null
  customerName: string
  customerPhone: string
  amount: number
  fee: number
  method: 'M-Pesa' | 'Card'
  status: 'Pending' | 'Successful' | 'Failed' | 'Reversed'
  source: string
  description: string
  createdAt: string
}

export interface TransactionSummary {
  totalCount: number
  successfulVolume: number
  successfulCount: number
  pendingCount: number
  failedCount: number
}

export interface PagedTransactions {
  items: Transaction[]
  summary: TransactionSummary
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
}
