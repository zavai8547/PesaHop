import type { DirectRequest, PagedDirectRequests } from '../types/directRequest'
import { apiRequest } from './api'

export interface CreateDirectRequestPayload {
  customerName: string
  phoneNumber: string
  amount: number
  description: string
}

export function fetchDirectRequests(page = 1, pageSize = 20): Promise<PagedDirectRequests> {
  return apiRequest<PagedDirectRequests>(
    `/api/v1/direct-requests?page=${page}&pageSize=${pageSize}`,
    { method: 'GET', auth: true },
  )
}

export function createDirectRequest(
  payload: CreateDirectRequestPayload,
): Promise<DirectRequest> {
  return apiRequest<DirectRequest>('/api/v1/direct-requests', {
    method: 'POST',
    auth: true,
    body: payload,
  })
}

export function updateDirectRequestStatus(
  id: string,
  status: DirectRequest['status'],
): Promise<DirectRequest> {
  return apiRequest<DirectRequest>(`/api/v1/direct-requests/${id}/status`, {
    method: 'PATCH',
    auth: true,
    body: { status },
  })
}

export function syncDirectRequestStatus(id: string): Promise<DirectRequest> {
  return apiRequest<DirectRequest>(`/api/v1/direct-requests/${id}/sync-status`, {
    method: 'POST',
    auth: true,
  })
}
