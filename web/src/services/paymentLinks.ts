import type {
  PagedPaymentLinks,
  PaymentLink,
  PublicPaymentLink,
} from '../types/paymentLink'
import { apiRequest } from './api'

export interface CreatePaymentLinkPayload {
  title: string
  description: string
  minAmount?: number
  maxAmount?: number
}

export function fetchPaymentLinks(page = 1, pageSize = 20): Promise<PagedPaymentLinks> {
  return apiRequest<PagedPaymentLinks>(
    `/api/v1/payment-links?page=${page}&pageSize=${pageSize}`,
    { method: 'GET', auth: true },
  )
}

export function createPaymentLink(payload: CreatePaymentLinkPayload): Promise<PaymentLink> {
  return apiRequest<PaymentLink>('/api/v1/payment-links', {
    method: 'POST',
    auth: true,
    body: payload,
  })
}

export function updatePaymentLinkStatus(
  id: string,
  status: 'Active' | 'Inactive',
): Promise<PaymentLink> {
  return apiRequest<PaymentLink>(`/api/v1/payment-links/${id}/status`, {
    method: 'PATCH',
    auth: true,
    body: { status },
  })
}

export function deletePaymentLink(id: string): Promise<void> {
  return apiRequest<void>(`/api/v1/payment-links/${id}`, {
    method: 'DELETE',
    auth: true,
  })
}

export function fetchPublicPaymentLink(slug: string): Promise<PublicPaymentLink> {
  return apiRequest<PublicPaymentLink>(`/api/v1/pay/${encodeURIComponent(slug)}`, {
    method: 'GET',
  })
}
