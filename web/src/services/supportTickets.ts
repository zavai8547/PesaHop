export type SupportCategory =
  | 'Payments'
  | 'Withdrawals'
  | 'Account'
  | 'Verification'
  | 'Technical issue'
  | 'Other'

export type SupportStatus = 'Open' | 'In Review' | 'Resolved'

export interface SupportTicket {
  id: string
  category: SupportCategory
  subject: string
  message: string
  transactionReference: string
  status: SupportStatus
  createdAt: string
}

export interface NewSupportTicket {
  category: SupportCategory
  subject: string
  message: string
  transactionReference: string
}

const STORAGE_KEY = 'pesahop_support_tickets_v1'

export function getSupportTickets(): SupportTicket[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) as SupportTicket[] : []
  } catch {
    return []
  }
}

export function createSupportTicket(
  input: NewSupportTicket,
): SupportTicket {
  const tickets = getSupportTickets()

  const now = new Date()
  const datePart = now.toISOString().slice(2, 10).replace(/-/g, '')
  const randomPart = Math.floor(1000 + Math.random() * 9000)

  const ticket: SupportTicket = {
    ...input,
    id: `PH-${datePart}-${randomPart}`,
    status: 'Open',
    createdAt: now.toISOString(),
  }

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify([ticket, ...tickets]),
  )

  return ticket
}
