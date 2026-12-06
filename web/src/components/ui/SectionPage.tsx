import type { ReactNode } from 'react'
import PageHeader from './PageHeader'

interface SectionPageProps {
  title: string
  description: string
  children?: ReactNode
}

export default function SectionPage({ title, description, children }: SectionPageProps) {
  return (
    <>
      <PageHeader title={title} description={description} />
      {children ?? (
        <div className="panel flex min-h-[300px] flex-col items-center justify-center text-center">
          <div className="rounded-2xl bg-emerald-50 p-4 text-emerald-700">
            <span className="text-2xl">✦</span>
          </div>
          <h3 className="mt-4 text-lg font-bold text-slate-900">{title}</h3>
          <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
            This section is ready for development. We'll add its forms, tables and API integration in the next stages.
          </p>
        </div>
      )}
    </>
  )
}
