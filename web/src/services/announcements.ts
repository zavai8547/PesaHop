import { apiRequest } from './api'

export type AnnouncementType = 'Information' | 'Success' | 'Warning' | 'Critical'

export interface MerchantAnnouncementDto {
  id: string
  title: string
  message: string
  type: AnnouncementType
  isDismissible: boolean
  createdAt: string
  expiresAt?: string | null
  postedBy: string
}

export function fetchActiveAnnouncements(): Promise<MerchantAnnouncementDto[]> {
  return apiRequest<MerchantAnnouncementDto[]>('/api/v1/announcements/active', {
    method: 'GET',
    auth: true,
  })
}

export function dismissAnnouncement(id: string): Promise<void> {
  return apiRequest<void>(`/api/v1/announcements/${id}/dismiss`, {
    method: 'POST',
    auth: true,
  })
}
