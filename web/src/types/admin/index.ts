export type MerchantStatus = 'Active' | 'Suspended' | 'Pending'

export interface AdminMerchant {
  id: string
  businessName: string
  ownerName: string
  email: string
  phone: string
  country: string
  createdAt: string
  status: MerchantStatus
  totalTransactions: number
  totalVolume: number
}

export type TransactionStatus = 'Successful' | 'Pending' | 'Failed' | 'Reversed'
export type PaymentMethod = 'M-Pesa' | 'Card'

export interface AdminTransaction {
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
  createdAt: string
}

export type WithdrawalStatus = 'Pending' | 'Approved' | 'Rejected' | 'Processing' | 'Paid'

export interface AdminWithdrawal {
  id: string
  reference: string
  merchantId: string
  merchantName: string
  amount: number
  fee: number
  netAmount: number
  method: 'M-Pesa' | 'Bank'
  destination: string
  accountName: string
  requestedAt: string
  status: WithdrawalStatus
  reviewedAt?: string
  reviewNote?: string
}
