export interface PaymentLink {
  id: string
  slug: string
  title: string
  description: string
  minAmount?: number
  maxAmount?: number
  status: 'Active' | 'Inactive'
  createdAt: string
  payments: number
}
