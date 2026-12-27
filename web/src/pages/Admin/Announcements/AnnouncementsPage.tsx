import { useCallback, useEffect, useState, type FormEvent } from 'react'
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  Megaphone,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import { useAuth } from '../../../hooks/useAuth'
import { ApiError } from '../../../services/api'
import {
  createAdminAnnouncement,
  deleteAdminAnnouncement,
  fetchAdminAnnouncements,
  toggleAdminAnnouncementPublish,
  updateAdminAnnouncement,
  type AdminAnnouncementAudience,
  type AdminAnnouncementDto,
  type AdminAnnouncementStatus,
  type AdminAnnouncementType,
} from '../../../services/admin/adminApiService'
import { formatAdminDate } from '../../../components/admin/ui/AdminPrimitives'

const ANNOUNCEMENT_TYPES: AdminAnnouncementType[] = [
  'Information',
  'Success',
  'Warning',
  'Critical',
]

const AUDIENCE_OPTIONS: { value: AdminAnnouncementAudience; label: string; hint: string }[] = [
  { value: 'AllMerchants', label: 'All merchants', hint: 'Every merchant account' },
  { value: 'ActiveMerchants', label: 'Active merchants', hint: 'Active accounts only' },
  { value: 'VerifiedMerchants', label: 'Verified merchants', hint: 'Verified email accounts' },
  { value: 'NewMerchants', label: 'New merchants', hint: 'Joined in the last 30 days' },
]

const typeBadgeClasses: Record<AdminAnnouncementType, string> = {
  Information: 'bg-blue-50 text-blue-700 ring-blue-200',
  Success: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Warning: 'bg-amber-50 text-amber-800 ring-amber-200',
  Critical: 'bg-red-50 text-red-700 ring-red-200',
}

const statusBadgeClasses: Record<AdminAnnouncementStatus, string> = {
  Live: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Scheduled: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  Draft: 'bg-slate-100 text-slate-600 ring-slate-200',
  Expired: 'bg-amber-50 text-amber-800 ring-amber-200',
}

const previewStyles: Record<
  AdminAnnouncementType,
  { container: string; iconWrap: string; badge: string; eyebrow: string; title: string; body: string; meta: string; Icon: typeof Info }
> = {
  Information: {
    container: 'border-blue-200 bg-blue-50',
    iconWrap: 'bg-blue-100 text-blue-700',
    badge: 'bg-blue-100 text-blue-800',
    eyebrow: 'text-blue-700',
    title: 'text-blue-950',
    body: 'text-blue-900/90',
    meta: 'text-blue-700/80',
    Icon: Info,
  },
  Success: {
    container: 'border-emerald-200 bg-emerald-50',
    iconWrap: 'bg-emerald-100 text-emerald-700',
    badge: 'bg-emerald-100 text-emerald-800',
    eyebrow: 'text-emerald-700',
    title: 'text-emerald-950',
    body: 'text-emerald-900/90',
    meta: 'text-emerald-700/80',
    Icon: CheckCircle2,
  },
  Warning: {
    container: 'border-amber-200 bg-amber-50',
    iconWrap: 'bg-amber-100 text-amber-700',
    badge: 'bg-amber-100 text-amber-800',
    eyebrow: 'text-amber-700',
    title: 'text-amber-950',
    body: 'text-amber-900/90',
    meta: 'text-amber-700/80',
    Icon: AlertTriangle,
  },
  Critical: {
    container: 'border-red-200 bg-red-50',
    iconWrap: 'bg-red-100 text-red-700',
    badge: 'bg-red-100 text-red-800',
    eyebrow: 'text-red-700',
    title: 'text-red-950',
    body: 'text-red-900/90',
    meta: 'text-red-700/80',
    Icon: AlertOctagon,
  },
}

const audienceLabel = (value: AdminAnnouncementAudience) =>
  AUDIENCE_OPTIONS.find((opt) => opt.value === value)?.label ?? value

function toDateTimeLocal(iso?: string | null): string {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function toIsoOrNull(localValue: string): string | null {
  if (!localValue.trim()) return null
  const date = new Date(localValue)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

const CAN_MANAGE_ROLES = new Set(['SuperAdmin', 'Admin', 'SupportAdmin'])

interface FormState {
  title: string
  message: string
  type: AdminAnnouncementType
  targetAudience: AdminAnnouncementAudience
  isPublished: boolean
  isDismissible: boolean
  startsAt: string
  expiresAt: string
}

const emptyForm: FormState = {
  title: '',
  message: '',
  type: 'Information',
  targetAudience: 'AllMerchants',
  isPublished: true,
  isDismissible: true,
  startsAt: '',
  expiresAt: '',
}

export default function AnnouncementsPage() {
  const { user } = useAuth()
  const canManage = CAN_MANAGE_ROLES.has(user?.role ?? '')

  const [items, setItems] = useState<AdminAnnouncementDto[]>([])
  const [totalCount, setTotalCount] = useState(0)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('All')
  const [publishFilter, setPublishFilter] = useState<'All' | 'Published' | 'Draft'>('All')

  const [modalOpen, setModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<AdminAnnouncementDto | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState<AdminAnnouncementDto | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)

  const loadAnnouncements = useCallback(async () => {
    const isPublishedParam =
      publishFilter === 'All' ? null : publishFilter === 'Published'
    const data = await fetchAdminAnnouncements({
      page,
      pageSize: 20,
      search,
      type: typeFilter,
      isPublished: isPublishedParam,
    })
    setItems(data.items)
    setTotalCount(data.totalCount)
    setTotalPages(data.totalPages)
  }, [page, search, typeFilter, publishFilter])

  useEffect(() => {
    let active = true
    const isPublishedParam =
      publishFilter === 'All' ? null : publishFilter === 'Published'

    fetchAdminAnnouncements({
      page,
      pageSize: 20,
      search,
      type: typeFilter,
      isPublished: isPublishedParam,
    })
      .then((data) => {
        if (!active) return
        setItems(data.items)
        setTotalCount(data.totalCount)
        setTotalPages(data.totalPages)
        setError('')
      })
      .catch((err: unknown) => {
        if (!active) return
        setError(
          err instanceof ApiError
            ? err.message
            : 'Unable to load announcements. Please try again.',
        )
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [page, search, typeFilter, publishFilter])

  function openCreateModal() {
    setEditingItem(null)
    setForm(emptyForm)
    setFormError('')
    setModalOpen(true)
  }

  function openEditModal(item: AdminAnnouncementDto) {
    setEditingItem(item)
    setForm({
      title: item.title,
      message: item.message,
      type: item.type,
      targetAudience: item.targetAudience,
      isPublished: item.isPublished,
      isDismissible: item.isDismissible,
      startsAt: toDateTimeLocal(item.startsAt),
      expiresAt: toDateTimeLocal(item.expiresAt),
    })
    setFormError('')
    setModalOpen(true)
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault()
    setFormError('')
    setNotice('')

    const title = form.title.trim()
    const message = form.message.trim()
    if (title.length < 3) {
      setFormError('Title must be at least 3 characters.')
      return
    }
    if (message.length < 5) {
      setFormError('Message must be at least 5 characters.')
      return
    }

    const startsAt = toIsoOrNull(form.startsAt)
    const expiresAt = toIsoOrNull(form.expiresAt)
    if (startsAt && expiresAt && new Date(expiresAt) <= new Date(startsAt)) {
      setFormError('Expiry date must be after the start date.')
      return
    }

    setSaving(true)
    try {
      const payload = {
        title,
        message,
        type: form.type,
        targetAudience: form.targetAudience,
        isPublished: form.isPublished,
        isDismissible: form.isDismissible,
        startsAt,
        expiresAt,
      }

      if (editingItem) {
        await updateAdminAnnouncement(editingItem.id, payload)
        setNotice(`Updated "${title}".`)
      } else {
        await createAdminAnnouncement(payload)
        setNotice(
          form.isPublished
            ? `Published "${title}".`
            : `Saved "${title}" as a draft.`,
        )
      }

      setModalOpen(false)
      await loadAnnouncements()
    } catch (err) {
      setFormError(
        err instanceof ApiError
          ? err.message
          : 'Could not save announcement. Please try again.',
      )
    } finally {
      setSaving(false)
    }
  }

  async function handleTogglePublish(item: AdminAnnouncementDto) {
    setError('')
    setNotice('')
    setBusyId(item.id)
    try {
      const next = !item.isPublished
      await toggleAdminAnnouncementPublish(item.id, next)
      setNotice(
        next
          ? `"${item.title}" is now published.`
          : `"${item.title}" has been moved back to drafts.`,
      )
      await loadAnnouncements()
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Could not update publication status.',
      )
    } finally {
      setBusyId(null)
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return
    setError('')
    setNotice('')
    setDeleting(true)
    try {
      await deleteAdminAnnouncement(deleteTarget.id)
      setNotice(`Deleted "${deleteTarget.title}".`)
      setDeleteTarget(null)
      await loadAnnouncements()
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Could not delete announcement.',
      )
    } finally {
      setDeleting(false)
    }
  }

  const liveCount = items.filter((i) => i.computedStatus === 'Live').length
  const scheduledCount = items.filter((i) => i.computedStatus === 'Scheduled').length
  const draftCount = items.filter((i) => i.computedStatus === 'Draft').length

  const preview = previewStyles[form.type]
  const PreviewIcon = preview.Icon

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#0B1D35]">Announcements</h1>
          <p className="mt-1 text-sm text-slate-500">
            Publish in-app banners directly to the merchant portal without sending extra emails.
          </p>
        </div>

        {canManage && (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1D35] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#132c4f]"
          >
            <Plus size={18} />
            New announcement
          </button>
        )}
      </div>

      {/* Feedback */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {notice}
        </div>
      )}

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Total announcements
          </p>
          <p className="mt-2 text-2xl font-bold text-[#0B1D35]">{totalCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Live on this page
          </p>
          <p className="mt-2 text-2xl font-bold text-emerald-600">{liveCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Scheduled
          </p>
          <p className="mt-2 text-2xl font-bold text-indigo-600">{scheduledCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Drafts
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-700">{draftCount}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              placeholder="Search title or message..."
              className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-[#C5A15A] focus:ring-2 focus:ring-[#C5A15A]/20"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value)
              setPage(1)
            }}
            aria-label="Filter by type"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#C5A15A]"
          >
            <option value="All">All types</option>
            {ANNOUNCEMENT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>

          <select
            value={publishFilter}
            onChange={(e) => {
              setPublishFilter(e.target.value as 'All' | 'Published' | 'Draft')
              setPage(1)
            }}
            aria-label="Filter by publication status"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#C5A15A]"
          >
            <option value="All">All statuses</option>
            <option value="Published">Published</option>
            <option value="Draft">Drafts only</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Loading announcements...
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
              <Megaphone size={22} />
            </div>
            <h3 className="mt-3 text-sm font-semibold text-[#0B1D35]">
              No announcements found
            </h3>
            <p className="mt-1 max-w-sm text-xs text-slate-500">
              {search || typeFilter !== 'All' || publishFilter !== 'All'
                ? 'Try clearing your search or filters to see other announcements.'
                : 'Create your first in-app announcement to reach merchants inside their dashboard.'}
            </p>
            {canManage && !search && typeFilter === 'All' && publishFilter === 'All' && (
              <button
                type="button"
                onClick={openCreateModal}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#0B1D35] px-4 py-2 text-xs font-semibold text-white hover:bg-[#132c4f]"
              >
                <Plus size={15} />
                Create announcement
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Announcement</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Audience</th>
                  <th className="px-4 py-3.5">Schedule</th>
                  <th className="px-4 py-3.5">Dismissals</th>
                  <th className="px-4 py-3.5">Created</th>
                  {canManage && <th className="px-5 py-3.5 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item) => (
                  <tr key={item.id} className="align-top hover:bg-slate-50/70">
                    <td className="max-w-md px-5 py-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-[#0B1D35]">{item.title}</span>
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${
                            typeBadgeClasses[item.type] ?? typeBadgeClasses.Information
                          }`}
                        >
                          {item.type}
                        </span>
                        {!item.isDismissible && (
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                            Pinned
                          </span>
                        )}
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                        {item.message}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        By {item.createdByName}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${
                          statusBadgeClasses[item.computedStatus] ?? statusBadgeClasses.Draft
                        }`}
                      >
                        {item.computedStatus}
                      </span>
                    </td>

                    <td className="px-4 py-4 text-xs text-slate-600">
                      {audienceLabel(item.targetAudience)}
                    </td>

                    <td className="px-4 py-4 text-xs text-slate-600">
                      {item.startsAt || item.expiresAt ? (
                        <div className="space-y-0.5">
                          <p>
                            <span className="text-slate-400">Start:</span>{' '}
                            {item.startsAt ? formatAdminDate(item.startsAt) : 'Immediate'}
                          </p>
                          <p>
                            <span className="text-slate-400">End:</span>{' '}
                            {item.expiresAt ? formatAdminDate(item.expiresAt) : 'No expiry'}
                          </p>
                        </div>
                      ) : (
                        <span className="text-slate-400">Immediate · No expiry</span>
                      )}
                    </td>

                    <td className="px-4 py-4 text-xs font-medium text-slate-700">
                      {item.dismissalsCount}
                    </td>

                    <td className="px-4 py-4 text-xs text-slate-500">
                      {formatAdminDate(item.createdAt)}
                    </td>

                    {canManage && (
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => void handleTogglePublish(item)}
                            disabled={busyId === item.id}
                            title={item.isPublished ? 'Unpublish' : 'Publish'}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
                          >
                            {item.isPublished ? <EyeOff size={14} /> : <Eye size={14} />}
                            {item.isPublished ? 'Unpublish' : 'Publish'}
                          </button>

                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            title="Edit announcement"
                            aria-label="Edit announcement"
                            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-[#0B1D35]"
                          >
                            <Pencil size={14} />
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            title="Delete announcement"
                            aria-label="Delete announcement"
                            className="rounded-lg border border-red-200 p-1.5 text-red-600 transition hover:bg-red-50"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-200 px-5 py-3 text-xs text-slate-600">
            <span>
              Page {page} of {totalPages} ({totalCount} total)
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium hover:bg-slate-50 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium hover:bg-slate-50 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-[#0B1D35]">
                  {editingItem ? 'Edit announcement' : 'Create announcement'}
                </h2>
                <p className="text-xs text-slate-500">
                  Merchants see live announcements inside their dashboard until dismissed or expired.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={(e) => void handleSave(e)} className="space-y-5 p-6">
              {formError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Title
                </label>
                <input
                  type="text"
                  maxLength={160}
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="Scheduled maintenance"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C5A15A] focus:ring-2 focus:ring-[#C5A15A]/20"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Message
                </label>
                <textarea
                  rows={4}
                  maxLength={2000}
                  value={form.message}
                  onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                  placeholder="We will be performing scheduled maintenance on Saturday. Some payment services may be temporarily unavailable."
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C5A15A] focus:ring-2 focus:ring-[#C5A15A]/20"
                  required
                />
                <p className="mt-1 text-right text-[11px] text-slate-400">
                  {form.message.length}/2000
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Message type
                  </label>
                  <select
                    value={form.type}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, type: e.target.value as AdminAnnouncementType }))
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#C5A15A]"
                  >
                    {ANNOUNCEMENT_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Target audience
                  </label>
                  <select
                    value={form.targetAudience}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        targetAudience: e.target.value as AdminAnnouncementAudience,
                      }))
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#C5A15A]"
                  >
                    {AUDIENCE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label} ({opt.hint})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Start date (optional)
                  </label>
                  <input
                    type="datetime-local"
                    value={form.startsAt}
                    onChange={(e) => setForm((f) => ({ ...f, startsAt: e.target.value }))}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C5A15A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Expiry date (optional)
                  </label>
                  <input
                    type="datetime-local"
                    value={form.expiresAt}
                    onChange={(e) => setForm((f) => ({ ...f, expiresAt: e.target.value }))}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C5A15A]"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.isDismissible}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, isDismissible: e.target.checked }))
                    }
                    className="h-4 w-4 rounded border-slate-300 text-[#0B1D35] focus:ring-[#C5A15A]"
                  />
                  Allow merchants to dismiss this message
                </label>

                <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, isPublished: e.target.checked }))
                    }
                    className="h-4 w-4 rounded border-slate-300 text-[#0B1D35] focus:ring-[#C5A15A]"
                  />
                  Publish immediately
                </label>
              </div>

              {/* Live preview */}
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Merchant portal preview
                </p>
                <div className={`rounded-2xl border p-4 ${preview.container}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div
                        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${preview.iconWrap}`}
                      >
                        <PreviewIcon size={16} />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`text-[10px] font-semibold uppercase tracking-wider ${preview.eyebrow}`}
                          >
                            PesaHop announcement
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${preview.badge}`}
                          >
                            {form.type}
                          </span>
                        </div>
                        <p className={`mt-1 text-sm font-bold ${preview.title}`}>
                          {form.title.trim() || 'Scheduled maintenance'}
                        </p>
                        <p className={`mt-1 whitespace-pre-line text-xs leading-relaxed ${preview.body}`}>
                          {form.message.trim() ||
                            'Your announcement message will appear here in the merchant portal.'}
                        </p>
                        <p className={`mt-2 text-[11px] ${preview.meta}`}>Posted by PesaHop</p>
                      </div>
                    </div>

                    {form.isDismissible && (
                      <span className="shrink-0 rounded-lg border border-black/10 bg-white/70 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                        Dismiss
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#0B1D35] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#132c4f] disabled:opacity-60"
                >
                  {saving
                    ? 'Saving...'
                    : editingItem
                      ? 'Save changes'
                      : form.isPublished
                        ? 'Publish announcement'
                        : 'Save draft'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-[#0B1D35]">Delete announcement?</h3>
            <p className="mt-2 text-sm text-slate-600">
              Are you sure you want to delete{' '}
              <span className="font-semibold text-[#0B1D35]">{deleteTarget.title}</span>?
              This will immediately remove it from the merchant portal.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleDeleteConfirm()}
                disabled={deleting}
                className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
