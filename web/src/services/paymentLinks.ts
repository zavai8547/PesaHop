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

export interface PublicStkPushPayload {
  amount: number
  phoneNumber: string
  customerName?: string
}

export interface PublicStkPushResponse {
  transactionId: string
  reference: string
  providerReference?: string | null
  checkoutRequestId?: string | null
  status: 'Pending' | 'Successful' | 'Failed' | string
  amount: number
  fee: number
  phoneNumber: string
  message: string
}

export interface PublicCheckoutStatusResponse {
  reference: string
  status: 'Pending' | 'Successful' | 'Failed' | string
  mpesaReceipt?: string | null
  amount: number
  updatedAt: string
  failureReason?: string | null
}

export function initiatePublicStkPush(
  slug: string,
  payload: PublicStkPushPayload,
): Promise<PublicStkPushResponse> {
  return apiRequest<PublicStkPushResponse>(`/api/v1/pay/${encodeURIComponent(slug)}/stk-push`, {
    method: 'POST',
    body: payload,
  })
}

export function fetchPublicCheckoutStatus(
  slug: string,
  reference: string,
): Promise<PublicCheckoutStatusResponse> {
  return apiRequest<PublicCheckoutStatusResponse>(
    `/api/v1/pay/${encodeURIComponent(slug)}/status?reference=${encodeURIComponent(reference)}`,
    { method: 'GET' },
  )
}

export interface PaymentMethodWaitlistResponse {
  alreadyRegistered: boolean
  message: string
}

export function joinCardWaitlist(
  slug: string,
  email: string,
): Promise<PaymentMethodWaitlistResponse> {
  return apiRequest<PaymentMethodWaitlistResponse>(
    `/api/v1/pay/${encodeURIComponent(slug)}/waitlist`,
    {
      method: 'POST',
      body: { feature: 'card', email },
    },
  )
}
