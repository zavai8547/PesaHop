import type { DirectRequest } from '../types/directRequest'

const STORAGE_KEY = 'payment-platform-direct-requests'

export function getDirectRequests(): DirectRequest[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]') as DirectRequest[]
  } catch {
    return []
  }
}

export function createDirectRequest(
  data: Omit<DirectRequest, 'id' | 'status' | 'createdAt'>
): DirectRequest {
  const request: DirectRequest = {
    ...data,
    id: crypto.randomUUID(),
    status: 'Pending',
    createdAt: new Date().toISOString(),
  }

  const requests = getDirectRequests()
  localStorage.setItem(STORAGE_KEY, JSON.stringify([request, ...requests]))

  return request
}

export function updateDirectRequestStatus(
  id: string,
  status: DirectRequest['status']
): void {
  const requests = getDirectRequests().map(request =>
    request.id === id ? { ...request, status } : request
  )

  localStorage.setItem(STORAGE_KEY, JSON.stringify(requests))
}
