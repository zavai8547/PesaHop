import type {
  AdminMerchant,
  AdminTransaction,
  AdminWithdrawal,
  MerchantStatus,
  WithdrawalStatus,
} from '../../types/admin'

const STORAGE_KEYS = {
  merchants: 'pesahop_admin_merchants_v1',
  transactions: 'pesahop_admin_transactions_v1',
  withdrawals: 'pesahop_admin_withdrawals_v1',
}

const demoMerchants: AdminMerchant[] = [
  {
    id: 'MER-1001',
    businessName: 'Nairobi Events Co.',
    ownerName: 'James Mwangi',
    email: 'james@nairobievents.example',
    phone: '+254712345601',
    country: 'Kenya',
    createdAt: '2026-10-12T09:30:00.000Z',
    status: 'Active',
    totalTransactions: 428,
    totalVolume: 1845000,
  },
  {
    id: 'MER-1002',
    businessName: 'Green Basket Store',
    ownerName: 'Mary Wanjiku',
    email: 'mary@greenbasket.example',
    phone: '+254722345602',
    country: 'Kenya',
    createdAt: '2026-10-18T11:15:00.000Z',
    status: 'Active',
    totalTransactions: 216,
    totalVolume: 672300,
  },
  {
    id: 'MER-1003',
    businessName: 'Hope Community Church',
    ownerName: 'Peter Otieno',
    email: 'admin@hopechurch.example',
    phone: '+254733345603',
    country: 'Kenya',
    createdAt: '2026-11-02T08:00:00.000Z',
    status: 'Pending',
    totalTransactions: 0,
    totalVolume: 0,
  },
  {
    id: 'MER-1004',
    businessName: 'Urban Threads',
    ownerName: 'Anne Njeri',
    email: 'anne@urbanthreads.example',
    phone: '+254744345604',
    country: 'Kenya',
    createdAt: '2026-11-10T14:20:00.000Z',
    status: 'Suspended',
    totalTransactions: 89,
    totalVolume: 245000,
  },
  {
    id: 'MER-1005',
    businessName: 'Peak Fitness',
    ownerName: 'David Kiptoo',
    email: 'david@peakfitness.example',
    phone: '+254755345605',
    country: 'Kenya',
    createdAt: '2026-11-21T10:45:00.000Z',
    status: 'Active',
    totalTransactions: 153,
    totalVolume: 518900,
  },
]

const demoTransactions: AdminTransaction[] = [
  {
    id: 'TX-9001',
    reference: 'PH-20261209-001',
    merchantId: 'MER-1001',
    merchantName: 'Nairobi Events Co.',
    customerName: 'Brian Kamau',
    customerPhone: '+254711000001',
    amount: 25000,
    fee: 375,
    method: 'M-Pesa',
    status: 'Successful',
    createdAt: '2026-12-09T16:42:00.000Z',
  },
  {
    id: 'TX-9002',
    reference: 'PH-20261209-002',
    merchantId: 'MER-1002',
    merchantName: 'Green Basket Store',
    customerName: 'Lucy Achieng',
    customerPhone: '+254711000002',
    amount: 4800,
    fee: 72,
    method: 'Card',
    status: 'Successful',
    createdAt: '2026-12-09T15:35:00.000Z',
  },
  {
    id: 'TX-9003',
    reference: 'PH-20261209-003',
    merchantId: 'MER-1001',
    merchantName: 'Nairobi Events Co.',
    customerName: 'Kevin Maina',
    customerPhone: '+254711000003',
    amount: 12000,
    fee: 180,
    method: 'M-Pesa',
    status: 'Pending',
    createdAt: '2026-12-09T14:50:00.000Z',
  },
  {
    id: 'TX-9004',
    reference: 'PH-20261209-004',
    merchantId: 'MER-1005',
    merchantName: 'Peak Fitness',
    customerName: 'Grace Wambui',
    customerPhone: '+254711000004',
    amount: 3500,
    fee: 53,
    method: 'M-Pesa',
    status: 'Failed',
    createdAt: '2026-12-09T13:12:00.000Z',
  },
  {
    id: 'TX-9005',
    reference: 'PH-20261208-021',
    merchantId: 'MER-1004',
    merchantName: 'Urban Threads',
    customerName: 'Michael Otieno',
    customerPhone: '+254711000005',
    amount: 8900,
    fee: 134,
    method: 'Card',
    status: 'Reversed',
    createdAt: '2026-12-08T18:22:00.000Z',
  },
  {
    id: 'TX-9006',
    reference: 'PH-20261208-020',
    merchantId: 'MER-1002',
    merchantName: 'Green Basket Store',
    customerName: 'Faith Naliaka',
    customerPhone: '+254711000006',
    amount: 1750,
    fee: 26,
    method: 'M-Pesa',
    status: 'Successful',
    createdAt: '2026-12-08T17:05:00.000Z',
  },
]

const demoWithdrawals: AdminWithdrawal[] = [
  {
    id: 'WD-7001',
    reference: 'WD-20261209-001',
    merchantId: 'MER-1001',
    merchantName: 'Nairobi Events Co.',
    amount: 85000,
    fee: 100,
    netAmount: 84900,
    method: 'M-Pesa',
    destination: '+254712345601',
    accountName: 'James Mwangi',
    requestedAt: '2026-12-09T12:15:00.000Z',
    status: 'Pending',
  },
  {
    id: 'WD-7002',
    reference: 'WD-20261209-002',
    merchantId: 'MER-1002',
    merchantName: 'Green Basket Store',
    amount: 32000,
    fee: 100,
    netAmount: 31900,
    method: 'Bank',
    destination: '**** 4821 · Equity Bank',
    accountName: 'Mary Wanjiku',
    requestedAt: '2026-12-09T10:40:00.000Z',
    status: 'Pending',
  },
  {
    id: 'WD-7003',
    reference: 'WD-20261208-008',
    merchantId: 'MER-1005',
    merchantName: 'Peak Fitness',
    amount: 15000,
    fee: 100,
    netAmount: 14900,
    method: 'M-Pesa',
    destination: '+254755345605',
    accountName: 'David Kiptoo',
    requestedAt: '2026-12-08T15:30:00.000Z',
    status: 'Approved',
    reviewedAt: '2026-12-08T16:00:00.000Z',
    reviewNote: 'Demo approval',
  },
  {
    id: 'WD-7004',
    reference: 'WD-20261207-004',
    merchantId: 'MER-1004',
    merchantName: 'Urban Threads',
    amount: 12000,
    fee: 100,
    netAmount: 11900,
    method: 'M-Pesa',
    destination: '+254744345604',
    accountName: 'Anne Njeri',
    requestedAt: '2026-12-07T09:20:00.000Z',
    status: 'Rejected',
    reviewedAt: '2026-12-07T11:10:00.000Z',
    reviewNote: 'Demo rejection: account review required',
  },
]

function readData<T>(key: string, fallback: T[]): T[] {
  try {
    const stored = localStorage.getItem(key)
    if (!stored) {
      localStorage.setItem(key, JSON.stringify(fallback))
      return fallback
    }

    const parsed: unknown = JSON.parse(stored)
    return Array.isArray(parsed) ? (parsed as T[]) : fallback
  } catch {
    return fallback
  }
}

function writeData<T>(key: string, data: T[]): T[] {
  localStorage.setItem(key, JSON.stringify(data))
  return data
}

export const adminDemoService = {
  getMerchants(): AdminMerchant[] {
    return readData(STORAGE_KEYS.merchants, demoMerchants)
  },

  updateMerchantStatus(id: string, status: MerchantStatus): AdminMerchant[] {
    const merchants = this.getMerchants().map((merchant) =>
      merchant.id === id ? { ...merchant, status } : merchant,
    )
    return writeData(STORAGE_KEYS.merchants, merchants)
  },

  getTransactions(): AdminTransaction[] {
    return readData(STORAGE_KEYS.transactions, demoTransactions)
  },

  getWithdrawals(): AdminWithdrawal[] {
    return readData(STORAGE_KEYS.withdrawals, demoWithdrawals)
  },

  updateWithdrawalStatus(
    id: string,
    status: WithdrawalStatus,
    reviewNote: string,
  ): AdminWithdrawal[] {
    const withdrawals = this.getWithdrawals().map((withdrawal) =>
      withdrawal.id === id
        ? {
            ...withdrawal,
            status,
            reviewedAt: new Date().toISOString(),
            reviewNote,
          }
        : withdrawal,
    )
    return writeData(STORAGE_KEYS.withdrawals, withdrawals)
  },
}
