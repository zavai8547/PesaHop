import type { PaymentLink } from '../types/paymentLink'

const STORAGE_KEY = 'payment-platform-links'

export function getPaymentLinks(): PaymentLink[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]') as PaymentLink[]
  } catch {
    return []
  }
}

export function savePaymentLinks(links: PaymentLink[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(links))
}

export function createPaymentLink(
  data: Omit<PaymentLink, 'id' | 'slug' | 'status' | 'createdAt' | 'payments'>
): PaymentLink {
  const link: PaymentLink = {
    ...data,
    id: crypto.randomUUID(),
    slug: crypto.randomUUID().slice(0, 8),
    status: 'Active',
    createdAt: new Date().toISOString(),
    payments: 0,
  }

  savePaymentLinks([...getPaymentLinks(), link])
  return link
}

export function updatePaymentLinkStatus(id: string) {
  const links = getPaymentLinks().map(link =>
    link.id === id
      ? { ...link, status: link.status === 'Active' ? 'Inactive' as const : 'Active' as const }
      : link
  )

  savePaymentLinks(links)
}

export function deletePaymentLink(id: string) {
  savePaymentLinks(getPaymentLinks().filter(link => link.id !== id))
}
