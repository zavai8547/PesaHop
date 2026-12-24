import { useEffect, useState } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ApiError } from '../../../services/api'
import {
  fetchAdminSupportAnalytics,
  type AdminSupportAnalyticsDto,
} from '../../../services/admin/adminApiService'
import { AdminMetricCard, AdminPageHeader } from '../../../components/admin/ui/AdminPrimitives'

export default function AdminSupportAnalyticsPage() {
  const [days, setDays] = useState<7 | 30 | 90>(30)
  const [data, setData] = useState<AdminSupportAnalyticsDto | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    fetchAdminSupportAnalytics(days)
      .then((res) => {
        if (!active) return
        setData(res)
        setError('')
      })
      .catch((err) => {
        if (!active) return
        setError(err instanceof ApiError ? err.message : 'Unable to load support analytics.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [days])

  const maxCategory = Math.max(1, ...(data?.byCategory.map((c) => c.count) ?? [1]))
  const maxPriority = Math.max(1, ...(data?.byPriority.map((p) => p.count) ?? [1]))

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Support Analytics"
        description="Track ticket volume, resolution rate and issue distribution across PesaHop."
        action={
          <div className="flex gap-2">
            {([7, 30, 90] as const).map((period) => (
              <button
                key={period}
                type="button"
                onClick={() => setDays(period)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold ${
                  days === period
                    ? 'bg-[#0B1D35] text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {period} days
              </button>
            ))}
          </div>
        }
      />

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading && !data ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Loading support analytics...
        </div>
      ) : data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <AdminMetricCard label="Total tickets" value={String(data.counts.totalCount)} detail={`${data.counts.openCount} open · ${data.counts.inReviewCount} in review`} />
            <AdminMetricCard label="Resolution rate" value={`${data.resolutionRatePercent}%`} detail={`${data.counts.resolvedCount + data.counts.closedCount} resolved or closed`} />
            <AdminMetricCard label="Avg. messages / ticket" value={String(data.averageMessagesPerTicket)} />
            <AdminMetricCard label="High priority" value={String(data.byPriority.find((p) => p.priority === 'High')?.count ?? 0)} />
          </div>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5">
              <h2 className="font-semibold text-slate-900">Ticket volume trend</h2>
              <p className="mt-1 text-xs text-slate-500">Created vs resolved tickets over the last {data.periodDays} days</p>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.dailyTrend} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="date" tickFormatter={(d: string) => d.slice(5)} tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Area type="monotone" dataKey="created" name="Created" stroke="#0B1D35" fill="#0B1D35" fillOpacity={0.12} strokeWidth={2} />
                  <Area type="monotone" dataKey="resolved" name="Resolved" stroke="#10B981" fill="#10B981" fillOpacity={0.12} strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          <div className="grid gap-6 md:grid-cols-2">
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="font-semibold text-slate-900">By category</h2>
              <p className="mt-1 text-xs text-slate-500">Most common support topics</p>
              {data.byCategory.length === 0 ? (
                <p className="mt-6 text-sm text-slate-400">No ticket data yet.</p>
              ) : (
                <div className="mt-5 space-y-4">
                  {data.byCategory.map((item) => (
                    <div key={item.category}>
                      <div className="mb-1.5 flex justify-between text-sm">
                        <span className="text-slate-700">{item.category}</span>
                        <span className="font-semibold text-slate-900">{item.count}</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-[#C5A15A]" style={{ width: `${(item.count / maxCategory) * 100}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="font-semibold text-slate-900">By priority</h2>
              <p className="mt-1 text-xs text-slate-500">Urgency breakdown across all tickets</p>
              <div className="mt-5 space-y-4">
                {data.byPriority.map((item) => (
                  <div key={item.priority}>
                    <div className="mb-1.5 flex justify-between text-sm">
                      <span className="text-slate-700">{item.priority}</span>
                      <span className="font-semibold text-slate-900">{item.count}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${
                          item.priority === 'High'
                            ? 'bg-red-500'
                            : item.priority === 'Normal'
                              ? 'bg-blue-500'
                              : 'bg-slate-400'
                        }`}
                        style={{ width: `${(item.count / maxPriority) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </>
      ) : null}
    </div>
  )
}
