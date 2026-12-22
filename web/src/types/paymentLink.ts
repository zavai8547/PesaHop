export interface PaymentLink {
  id: string
  slug: string
  title: string
  description: string
  minAmount?: number | null
  maxAmount?: number | null
  status: 'Active' | 'Inactive'
  createdAt: string
  payments: number
}

export interface PagedPaymentLinks {
  items: PaymentLink[]
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
}

export interface PublicPaymentLink {
  slug: string
  title: string
  description: string
  businessName: string
  minAmount?: number | null
  maxAmount?: number | null
  status: 'Active' | 'Inactive'
}
