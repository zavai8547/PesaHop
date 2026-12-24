import { apiRequest } from './api'

export type SupportCategory =
  | 'Account and login'
  | 'Payments'
  | 'Withdrawals'
  | 'Payment links'
  | 'Transactions'
  | 'Wallet'
  | 'Technical issue'
  | 'Other'

export type SupportPriority = 'Low' | 'Normal' | 'High'

export type SupportStatus = 'Open' | 'In Review' | 'Resolved' | 'Closed'

export interface SupportMessage {
  id: string
  authorType: 'Merchant' | 'Support' | string
  body: string
  createdAt: string
}

export interface SupportTicketSummary {
  id: string
  reference: string
  subject: string
  category: SupportCategory | string
  priority: SupportPriority | string
  status: SupportStatus | string
  createdAt: string
  updatedAt: string
}

export interface SupportTicketDetail {
  ticket: SupportTicketSummary
  messages: SupportMessage[]
}

export interface PagedSupportTickets {
  items: SupportTicketSummary[]
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
}

export interface NewSupportTicket {
  subject: string
  category: SupportCategory
  priority: SupportPriority
  message: string
}

export function fetchSupportTickets(page = 1, pageSize = 20): Promise<PagedSupportTickets> {
  return apiRequest<PagedSupportTickets>(
    `/api/v1/support/tickets?page=${page}&pageSize=${pageSize}`,
    { method: 'GET', auth: true },
  )
}

export function createSupportTicket(input: NewSupportTicket): Promise<SupportTicketDetail> {
  return apiRequest<SupportTicketDetail>('/api/v1/support/tickets', {
    method: 'POST',
    auth: true,
    body: input,
  })
}

export function fetchSupportTicketById(id: string): Promise<SupportTicketDetail> {
  return apiRequest<SupportTicketDetail>(`/api/v1/support/tickets/${id}`, {
    method: 'GET',
    auth: true,
  })
}

export function replyToSupportTicket(id: string, message: string): Promise<SupportTicketDetail> {
  return apiRequest<SupportTicketDetail>(`/api/v1/support/tickets/${id}/messages`, {
    method: 'POST',
    auth: true,
    body: { message },
  })
}
