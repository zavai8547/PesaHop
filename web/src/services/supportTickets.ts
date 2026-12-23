import { apiRequest } from './api'

export const supportCategories = ['Account and login', 'Payments', 'Withdrawals', 'Payment links', 'Transactions', 'Wallet', 'Technical issue', 'Other'] as const
export const supportPriorities = ['Low', 'Normal', 'High'] as const
export type SupportCategory = typeof supportCategories[number]
export type SupportPriority = typeof supportPriorities[number]
export interface SupportTicket {
  id: string
  reference: string
  subject: string
  category: SupportCategory
  priority: SupportPriority
  status: string
  createdAt: string
  updatedAt: string
}
export interface SupportMessage {
  id: string
  authorType: string
  body: string
  createdAt: string
}
export interface SupportTicketDetail {
  ticket: SupportTicket
  messages: SupportMessage[]
}
export interface PagedSupportTickets {
  items: SupportTicket[]
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
}
export function getSupportTickets(page = 1) {
  return apiRequest<PagedSupportTickets>('/api/v1/support/tickets?page=' + page + '&pageSize=20', { auth: true })
}
export function createSupportTicket(input: { subject: string; category: SupportCategory; priority: SupportPriority; message: string }) {
  return apiRequest<SupportTicketDetail>('/api/v1/support/tickets', { method: 'POST', auth: true, body: input })
}
export function getSupportTicket(id: string) {
  return apiRequest<SupportTicketDetail>('/api/v1/support/tickets/' + encodeURIComponent(id), { auth: true })
}
export function replyToSupportTicket(id: string, message: string) {
  return apiRequest<SupportTicketDetail>('/api/v1/support/tickets/' + encodeURIComponent(id) + '/messages', { method: 'POST', auth: true, body: { message } })
}
