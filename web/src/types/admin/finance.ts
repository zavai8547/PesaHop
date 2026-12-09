export type WalletStatus = 'Active' | 'Frozen' | 'Restricted'

export interface AdminWallet {
  id: string
  merchantId: string
  merchantName: string
  availableBalance: number
  pendingBalance: number
  totalReceived: number
  totalWithdrawn: number
  currency: 'KES'
  status: WalletStatus
  updatedAt: string
}

export interface AdminTokenAccount {
  id: string
  merchantId: string
  merchantName: string
  balance: number
  totalPurchased: number
  totalUsed: number
  updatedAt: string
}

export interface AdminTokenActivity {
  id: string
  accountId: string
  merchantName: string
  type: 'Purchase' | 'Usage' | 'Adjustment' | 'Refund'
  amount: number
  description: string
  createdAt: string
}

export type VerificationStatus = 'Pending' | 'In Review' | 'Approved' | 'Rejected'

export interface AdminVerification {
  id: string
  merchantId: string
  businessName: string
  ownerName: string
  email: string
  phone: string
  documentType: 'National ID' | 'Passport' | 'Business Registration'
  documentReference: string
  submittedAt: string
  status: VerificationStatus
  reviewedAt?: string
  reviewNote?: string
}
