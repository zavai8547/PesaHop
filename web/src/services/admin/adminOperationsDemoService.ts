import type {
  AdminWallet,
  AdminTokenAccount,
  AdminTokenActivity,
  AdminVerification,
  WalletStatus,
  VerificationStatus,
} from '../../types/admin/finance'

const KEYS = {
  wallets: 'pesahop_admin_wallets_v1',
  tokens: 'pesahop_admin_tokens_v1',
  tokenActivity: 'pesahop_admin_token_activity_v1',
  verification: 'pesahop_admin_verification_v1',
}

const seedWallets: AdminWallet[] = [
  {
    id: 'WAL-2001',
    merchantId: 'MER-1001',
    merchantName: 'Nairobi Events Co.',
    availableBalance: 246500,
    pendingBalance: 25000,
    totalReceived: 1845000,
    totalWithdrawn: 1573500,
    currency: 'KES',
    status: 'Active',
    updatedAt: '2026-12-09T16:42:00.000Z',
  },
  {
    id: 'WAL-2002',
    merchantId: 'MER-1002',
    merchantName: 'Green Basket Store',
    availableBalance: 78400,
    pendingBalance: 4800,
    totalReceived: 672300,
    totalWithdrawn: 589100,
    currency: 'KES',
    status: 'Active',
    updatedAt: '2026-12-09T15:35:00.000Z',
  },
  {
    id: 'WAL-2003',
    merchantId: 'MER-1003',
    merchantName: 'Hope Community Church',
    availableBalance: 0,
    pendingBalance: 0,
    totalReceived: 0,
    totalWithdrawn: 0,
    currency: 'KES',
    status: 'Restricted',
    updatedAt: '2026-12-08T10:00:00.000Z',
  },
  {
    id: 'WAL-2004',
    merchantId: 'MER-1004',
    merchantName: 'Urban Threads',
    availableBalance: 12500,
    pendingBalance: 0,
    totalReceived: 245000,
    totalWithdrawn: 220000,
    currency: 'KES',
    status: 'Frozen',
    updatedAt: '2026-12-07T09:20:00.000Z',
  },
  {
    id: 'WAL-2005',
    merchantId: 'MER-1005',
    merchantName: 'Peak Fitness',
    availableBalance: 43200,
    pendingBalance: 3500,
    totalReceived: 518900,
    totalWithdrawn: 472200,
    currency: 'KES',
    status: 'Active',
    updatedAt: '2026-12-09T13:12:00.000Z',
  },
]

const seedTokens: AdminTokenAccount[] = [
  {
    id: 'TOK-3001',
    merchantId: 'MER-1001',
    merchantName: 'Nairobi Events Co.',
    balance: 420,
    totalPurchased: 1000,
    totalUsed: 580,
    updatedAt: '2026-12-09T16:42:00.000Z',
  },
  {
    id: 'TOK-3002',
    merchantId: 'MER-1002',
    merchantName: 'Green Basket Store',
    balance: 185,
    totalPurchased: 500,
    totalUsed: 315,
    updatedAt: '2026-12-09T15:35:00.000Z',
  },
  {
    id: 'TOK-3003',
    merchantId: 'MER-1003',
    merchantName: 'Hope Community Church',
    balance: 0,
    totalPurchased: 0,
    totalUsed: 0,
    updatedAt: '2026-12-08T10:00:00.000Z',
  },
  {
    id: 'TOK-3004',
    merchantId: 'MER-1004',
    merchantName: 'Urban Threads',
    balance: 65,
    totalPurchased: 200,
    totalUsed: 135,
    updatedAt: '2026-12-07T09:20:00.000Z',
  },
  {
    id: 'TOK-3005',
    merchantId: 'MER-1005',
    merchantName: 'Peak Fitness',
    balance: 290,
    totalPurchased: 600,
    totalUsed: 310,
    updatedAt: '2026-12-09T13:12:00.000Z',
  },
]

const seedTokenActivity: AdminTokenActivity[] = [
  {
    id: 'TA-001',
    accountId: 'TOK-3001',
    merchantName: 'Nairobi Events Co.',
    type: 'Purchase',
    amount: 200,
    description: 'Demo token purchase',
    createdAt: '2026-12-09T16:42:00.000Z',
  },
  {
    id: 'TA-002',
    accountId: 'TOK-3002',
    merchantName: 'Green Basket Store',
    type: 'Usage',
    amount: -1,
    description: 'Payment link creation',
    createdAt: '2026-12-09T15:35:00.000Z',
  },
  {
    id: 'TA-003',
    accountId: 'TOK-3005',
    merchantName: 'Peak Fitness',
    type: 'Refund',
    amount: 1,
    description: 'Demo initiation refund',
    createdAt: '2026-12-09T13:12:00.000Z',
  },
  {
    id: 'TA-004',
    accountId: 'TOK-3004',
    merchantName: 'Urban Threads',
    type: 'Usage',
    amount: -1,
    description: 'Direct payment request',
    createdAt: '2026-12-08T17:05:00.000Z',
  },
]

const seedVerification: AdminVerification[] = [
  {
    id: 'KYC-4001',
    merchantId: 'MER-1003',
    businessName: 'Hope Community Church',
    ownerName: 'Peter Otieno',
    email: 'admin@hopechurch.example',
    phone: '+254733345603',
    documentType: 'National ID',
    documentReference: 'ID-****-4821',
    submittedAt: '2026-12-08T09:20:00.000Z',
    status: 'Pending',
  },
  {
    id: 'KYC-4002',
    merchantId: 'MER-1001',
    businessName: 'Nairobi Events Co.',
    ownerName: 'James Mwangi',
    email: 'james@nairobievents.example',
    phone: '+254712345601',
    documentType: 'Business Registration',
    documentReference: 'BR-****-1034',
    submittedAt: '2026-12-07T14:10:00.000Z',
    status: 'In Review',
  },
  {
    id: 'KYC-4003',
    merchantId: 'MER-1002',
    businessName: 'Green Basket Store',
    ownerName: 'Mary Wanjiku',
    email: 'mary@greenbasket.example',
    phone: '+254722345602',
    documentType: 'National ID',
    documentReference: 'ID-****-7712',
    submittedAt: '2026-12-05T11:45:00.000Z',
    status: 'Approved',
    reviewedAt: '2026-12-06T08:30:00.000Z',
    reviewNote: 'Demo verification approved',
  },
  {
    id: 'KYC-4004',
    merchantId: 'MER-1004',
    businessName: 'Urban Threads',
    ownerName: 'Anne Njeri',
    email: 'anne@urbanthreads.example',
    phone: '+254744345604',
    documentType: 'Passport',
    documentReference: 'P-****-2250',
    submittedAt: '2026-12-04T10:00:00.000Z',
    status: 'Rejected',
    reviewedAt: '2026-12-04T15:00:00.000Z',
    reviewNote: 'Demo rejection: document details need clarification',
  },
]

function readList<T>(key: string, fallback: T[]): T[] {
  try {
    const value = localStorage.getItem(key)
    if (!value) {
      localStorage.setItem(key, JSON.stringify(fallback))
      return fallback
    }
    const parsed: unknown = JSON.parse(value)
    return Array.isArray(parsed) ? parsed as T[] : fallback
  } catch {
    return fallback
  }
}

function writeList<T>(key: string, value: T[]): T[] {
  localStorage.setItem(key, JSON.stringify(value))
  return value
}

export const adminOperationsDemoService = {
  getWallets(): AdminWallet[] {
    return readList(KEYS.wallets, seedWallets)
  },

  updateWalletStatus(id: string, status: WalletStatus): AdminWallet[] {
    const wallets = this.getWallets().map((wallet) =>
      wallet.id === id
        ? { ...wallet, status, updatedAt: new Date().toISOString() }
        : wallet,
    )
    return writeList(KEYS.wallets, wallets)
  },

  getTokenAccounts(): AdminTokenAccount[] {
    return readList(KEYS.tokens, seedTokens)
  },

  getTokenActivity(): AdminTokenActivity[] {
    return readList(KEYS.tokenActivity, seedTokenActivity)
  },

  adjustTokenBalance(id: string, amount: number, reason: string): AdminTokenAccount[] {
    const accounts = this.getTokenAccounts()
    const target = accounts.find((account) => account.id === id)

    if (!target) throw new Error('Token account not found.')
    if (!Number.isInteger(amount) || amount === 0) throw new Error('Enter a non-zero whole token amount.')
    if (target.balance + amount < 0) throw new Error('Adjustment cannot make the token balance negative.')

    const updated = accounts.map((account) =>
      account.id === id
        ? {
            ...account,
            balance: account.balance + amount,
            updatedAt: new Date().toISOString(),
          }
        : account,
    )

    writeList(KEYS.tokens, updated)

    const activity = this.getTokenActivity()
    activity.unshift({
      id: `TA-${Date.now()}`,
      accountId: target.id,
      merchantName: target.merchantName,
      type: 'Adjustment',
      amount,
      description: reason,
      createdAt: new Date().toISOString(),
    })
    writeList(KEYS.tokenActivity, activity)

    return updated
  },

  getVerifications(): AdminVerification[] {
    return readList(KEYS.verification, seedVerification)
  },

  updateVerification(
    id: string,
    status: VerificationStatus,
    reviewNote: string,
  ): AdminVerification[] {
    const submissions = this.getVerifications().map((submission) =>
      submission.id === id
        ? {
            ...submission,
            status,
            reviewedAt: new Date().toISOString(),
            reviewNote,
          }
        : submission,
    )
    return writeList(KEYS.verification, submissions)
  },
}
