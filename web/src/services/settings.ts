import { apiRequest } from './api'
import type { UserProfile } from '../types/auth'

export interface BusinessProfile {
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
export function updateBusinessProfile(body: BusinessProfile) {
  return apiRequest<UserProfile & Partial<BusinessProfile>>('/api/v1/profile/me', { method: 'PATCH', auth: true, body })
}
export function getNotificationPreferences() {
  return apiRequest<NotificationPreferences>('/api/v1/profile/notifications', { auth: true })
}
export function saveNotificationPreferences(body: NotificationPreferences) {
  return apiRequest<NotificationPreferences>('/api/v1/profile/notifications', { method: 'PUT', auth: true, body })
}
