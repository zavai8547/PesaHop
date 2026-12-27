import { useEffect, useState } from 'react'
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from 'lucide-react'
import { ApiError } from '../../services/api'
import {
  dismissAnnouncement,
  fetchActiveAnnouncements,
  type AnnouncementType,
  type MerchantAnnouncementDto,
} from '../../services/announcements'

const typeStyles: Record<
  AnnouncementType,
  {
    container: string
    iconWrap: string
    badge: string
    eyebrow: string
    title: string
    body: string
    meta: string
    dismissBtn: string
    Icon: typeof Info
  }
> = {
  Information: {
    container: 'border-blue-200 bg-blue-50/90',
    iconWrap: 'bg-blue-100 text-blue-700',
    badge: 'bg-blue-100 text-blue-800',
    eyebrow: 'text-blue-700',
    title: 'text-blue-950',
    body: 'text-blue-900/90',
    meta: 'text-blue-700/80',
    dismissBtn: 'border-blue-200 text-blue-800 hover:bg-blue-100',
    Icon: Info,
  },
  Success: {
    container: 'border-emerald-200 bg-emerald-50/90',
    iconWrap: 'bg-emerald-100 text-emerald-700',
    badge: 'bg-emerald-100 text-emerald-800',
    eyebrow: 'text-emerald-700',
    title: 'text-emerald-950',
    body: 'text-emerald-900/90',
    meta: 'text-emerald-700/80',
    dismissBtn: 'border-emerald-200 text-emerald-800 hover:bg-emerald-100',
    Icon: CheckCircle2,
  },
  Warning: {
    container: 'border-amber-200 bg-amber-50/95',
    iconWrap: 'bg-amber-100 text-amber-700',
    badge: 'bg-amber-100 text-amber-800',
    eyebrow: 'text-amber-700',
    title: 'text-amber-950',
    body: 'text-amber-900/90',
    meta: 'text-amber-700/80',
    dismissBtn: 'border-amber-300 text-amber-900 hover:bg-amber-100',
    Icon: AlertTriangle,
  },
  Critical: {
    container: 'border-red-200 bg-red-50/95',
    iconWrap: 'bg-red-100 text-red-700',
    badge: 'bg-red-100 text-red-800',
    eyebrow: 'text-red-700',
    title: 'text-red-950',
    body: 'text-red-900/90',
    meta: 'text-red-700/80',
    dismissBtn: 'border-red-200 text-red-800 hover:bg-red-100',
    Icon: AlertOctagon,
  },
}

function formatExpiry(value?: string | null): string | null {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export default function AnnouncementBanner() {
  const [items, setItems] = useState<MerchantAnnouncementDto[]>([])
  const [dismissingId, setDismissingId] = useState<string | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    fetchActiveAnnouncements()
      .then((data) => {
        if (active) setItems(data)
      })
      .catch(() => {
        // Silently skip banner load failures so the merchant dashboard remains usable.
      })

    return () => {
      active = false
    }
  }, [])

  async function handleDismiss(id: string) {
    setError('')
    setDismissingId(id)
    try {
      await dismissAnnouncement(id)
      setItems((prev) => prev.filter((item) => item.id !== id))
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Could not dismiss this announcement. Please try again.',
      )
    } finally {
      setDismissingId(null)
    }
  }

  if (items.length === 0) return null

  return (
    <section aria-label="PesaHop announcements" className="mb-6 space-y-3">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
          {error}
        </div>
      )}

      {items.map((item) => {
        const style = typeStyles[item.type] ?? typeStyles.Information
        const Icon = style.Icon
        const expiresLabel = formatExpiry(item.expiresAt)

        return (
          <div
            key={item.id}
            role={item.type === 'Critical' ? 'alert' : 'status'}
            className={`rounded-2xl border p-4 shadow-sm sm:p-5 ${style.container}`}
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-3">
                <div
                  className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${style.iconWrap}`}
                >
                  <Icon size={18} />
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-[11px] font-semibold uppercase tracking-wider ${style.eyebrow}`}
                    >
                      PesaHop announcement
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${style.badge}`}
                    >
                      {item.type}
                    </span>
                  </div>

                  <h3 className={`mt-1 text-sm font-bold sm:text-base ${style.title}`}>
                    {item.title}
                  </h3>
                  <p
                    className={`mt-1 whitespace-pre-line text-sm leading-relaxed ${style.body}`}
                  >
                    {item.message}
                  </p>
                  <p className={`mt-2 text-xs ${style.meta}`}>
                    Posted by {item.postedBy}
                    {expiresLabel ? ` · Active until ${expiresLabel}` : ''}
                  </p>
                </div>
              </div>

              {item.isDismissible && (
                <button
                  type="button"
                  onClick={() => void handleDismiss(item.id)}
                  disabled={dismissingId === item.id}
                  className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border bg-white/70 px-3 py-1.5 text-xs font-semibold transition disabled:opacity-60 ${style.dismissBtn}`}
                >
                  <X size={14} />
                  {dismissingId === item.id ? 'Dismissing…' : 'Dismiss'}
                </button>
              )}
            </div>
          </div>
        )
      })}
    </section>
  )
}
