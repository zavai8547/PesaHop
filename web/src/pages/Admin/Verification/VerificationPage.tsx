import { useMemo, useState } from 'react'
import type { AdminVerification, VerificationStatus } from '../../../types/admin/finance'
import { adminOperationsDemoService } from '../../../services/admin/adminOperationsDemoService'
import {
  AdminEmptyState,
  AdminMetricCard,
  AdminPageHeader,
  AdminStatusBadge,
  formatAdminDate,
} from '../../../components/admin/ui/AdminPrimitives'

export default function AdminVerificationPage() {
  const [submissions, setSubmissions] = useState<AdminVerification[]>(() => adminOperationsDemoService.getVerifications())
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selected, setSelected] = useState<AdminVerification | null>(null)

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return submissions.filter((submission) => {
      const matchesSearch =
        !term ||
        submission.businessName.toLowerCase().includes(term) ||
        submission.ownerName.toLowerCase().includes(term) ||
        submission.merchantId.toLowerCase().includes(term) ||
        submission.id.toLowerCase().includes(term) ||
        submission.email.toLowerCase().includes(term)

      return matchesSearch && (statusFilter === 'All' || submission.status === statusFilter)
    })
  }, [submissions, search, statusFilter])

  const pendingCount = submissions.filter((item) => item.status === 'Pending').length
  const reviewCount = submissions.filter((item) => item.status === 'In Review').length
  const approvedCount = submissions.filter((item) => item.status === 'Approved').length
  const rejectedCount = submissions.filter((item) => item.status === 'Rejected').length

  function reviewSubmission(submission: AdminVerification, status: VerificationStatus) {
    if (submission.status === 'Approved' || submission.status === 'Rejected') return

    const note = window.prompt(
      `DEMO ACTION: Mark ${submission.businessName} as ${status}.\nEnter the review note:`,
      status === 'Approved' ? 'Documents reviewed in demo environment' : 'Please provide corrected or clearer documentation',
    )

    if (note === null) return
    if (!note.trim()) {
      window.alert('A review note is required.')
      return
    }

    const updated = adminOperationsDemoService.updateVerification(
      submission.id,
      status,
      note.trim(),
    )
    setSubmissions(updated)
    setSelected(updated.find((item) => item.id === submission.id) ?? null)
  }

  function markInReview(submission: AdminVerification) {
    if (submission.status !== 'Pending') return

    const updated = adminOperationsDemoService.updateVerification(
      submission.id,
      'In Review',
      'Moved to review queue in demo environment',
    )
    setSubmissions(updated)
    setSelected(updated.find((item) => item.id === submission.id) ?? null)
  }

  return (
    <div>
      <AdminPageHeader
        title="Verification Management"
        description="Review merchant identity and business verification submissions."
        action={<span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">DEMO DATA</span>}
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminMetricCard label="Awaiting review" value={String(pendingCount)} />
        <AdminMetricCard label="In review" value={String(reviewCount)} />
        <AdminMetricCard label="Approved" value={String(approvedCount)} />
        <AdminMetricCard label="Rejected" value={String(rejectedCount)} />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search merchant, owner, submission or email..."
            className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400"
          />
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
          >
            <option value="All">All statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Review">In Review</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Submission</th>
                <th className="px-5 py-3 font-semibold">Merchant / Owner</th>
                <th className="px-5 py-3 font-semibold">Document type</th>
                <th className="px-5 py-3 font-semibold">Submitted</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((submission) => (
                <tr key={submission.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <span className="font-semibold text-slate-900">{submission.id}</span>
                    <span className="mt-1 block text-xs text-slate-500">{submission.merchantId}</span>
                  </td>
                  <td className="px-5 py-4">
                    <span className="block font-medium text-slate-800">{submission.businessName}</span>
                    <span className="mt-1 block text-xs text-slate-500">{submission.ownerName}</span>
                  </td>
                  <td className="px-5 py-4 text-slate-700">{submission.documentType}</td>
                  <td className="px-5 py-4 text-slate-600">{formatAdminDate(submission.submittedAt)}</td>
                  <td className="px-5 py-4"><AdminStatusBadge status={submission.status} /></td>
                  <td className="px-5 py-4 text-right">
                    <button onClick={() => setSelected(submission)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                      Review
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={6}><AdminEmptyState message="No verification submissions match your filters." /></td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
          Showing {filtered.length} of {submissions.length} submissions
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4" onClick={() => setSelected(null)}>
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{selected.id}</p>
                <h2 className="mt-1 text-xl font-bold text-slate-900">{selected.businessName}</h2>
                <p className="mt-1 text-sm text-slate-500">Verification submission review</p>
              </div>
              <button onClick={() => setSelected(null)} className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100">✕</button>
            </div>

            <div className="mt-5 flex items-center justify-between rounded-xl bg-slate-50 p-4">
              <div>
                <p className="text-xs text-slate-500">Current status</p>
                <div className="mt-2"><AdminStatusBadge status={selected.status} /></div>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500">Submitted</p>
                <p className="mt-1 text-sm font-semibold text-slate-800">{formatAdminDate(selected.submittedAt)}</p>
              </div>
            </div>

            <dl className="mt-5 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              <div><dt className="text-slate-500">Merchant ID</dt><dd className="mt-1 font-semibold text-slate-800">{selected.merchantId}</dd></div>
              <div><dt className="text-slate-500">Owner</dt><dd className="mt-1 font-semibold text-slate-800">{selected.ownerName}</dd></div>
              <div><dt className="text-slate-500">Email</dt><dd className="mt-1 font-semibold text-slate-800">{selected.email}</dd></div>
              <div><dt className="text-slate-500">Phone</dt><dd className="mt-1 font-semibold text-slate-800">{selected.phone}</dd></div>
              <div><dt className="text-slate-500">Document type</dt><dd className="mt-1 font-semibold text-slate-800">{selected.documentType}</dd></div>
              <div><dt className="text-slate-500">Document reference</dt><dd className="mt-1 font-semibold text-slate-800">{selected.documentReference}</dd></div>
              {selected.reviewedAt && (
                <div className="sm:col-span-2"><dt className="text-slate-500">Reviewed at</dt><dd className="mt-1 font-semibold text-slate-800">{formatAdminDate(selected.reviewedAt)}</dd></div>
              )}
              {selected.reviewNote && (
                <div className="sm:col-span-2"><dt className="text-slate-500">Review note</dt><dd className="mt-1 text-slate-800">{selected.reviewNote}</dd></div>
              )}
            </dl>

            <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-3">
              <p className="text-sm font-semibold text-amber-900">Document preview unavailable</p>
              <p className="mt-1 text-xs text-amber-800">This is sample metadata only. Real document access must use secure, permission-checked storage and audited access links.</p>
            </div>

            {selected.status === 'Pending' || selected.status === 'In Review' ? (
              <div className="mt-6 flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
                {selected.status === 'Pending' && (
                  <button onClick={() => markInReview(selected)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                    Mark in review
                  </button>
                )}
                <button onClick={() => reviewSubmission(selected, 'Rejected')} className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">
                  Reject
                </button>
                <button onClick={() => reviewSubmission(selected, 'Approved')} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">
                  Approve
                </button>
              </div>
            ) : (
              <div className="mt-6 border-t border-slate-100 pt-4">
                <p className="text-sm text-slate-500">This submission has already been reviewed.</p>
                <button onClick={() => setSelected(null)} className="mt-3 w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white">Close</button>
              </div>
            )}
            <p className="mt-3 text-xs text-amber-700">Demo only. This review does not verify a real person's identity or change a merchant's live permissions.</p>
          </div>
        </div>
      )}
    </div>
  )
}
