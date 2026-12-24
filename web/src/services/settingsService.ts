import type { UserProfile } from '../types/auth'
import { apiRequest } from './api'

export interface UpdateBusinessProfilePayload {
  fullName: string
  businessName: string
  businessDescription: string
  businessEmail: string
  businessPhone: string
  businessLocation: string
  businessWebsite: string
}

export interface NotificationPreferences {
  paymentReceived: boolean
  paymentFailed: boolean
  withdrawalUpdates: boolean
  paymentLinkActivity: boolean
  securityAlerts: boolean
  productAnnouncements: boolean
}

export function updateBusinessProfile(
  payload: UpdateBusinessProfilePayload,
): Promise<UserProfile> {
  return apiRequest<UserProfile>('/api/v1/profile/me', {
    method: 'PUT',
    auth: true,
    body: payload,
  })
}

export function fetchNotificationPreferences(): Promise<NotificationPreferences> {
  return apiRequest<NotificationPreferences>('/api/v1/profile/notifications', {
    method: 'GET',
    auth: true,
  })
}

export function updateNotificationPreferences(
  payload: NotificationPreferences,
): Promise<NotificationPreferences> {
  return apiRequest<NotificationPreferences>('/api/v1/profile/notifications', {
    method: 'PUT',
    auth: true,
    body: payload,
  })
}
