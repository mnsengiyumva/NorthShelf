import { lazy, Suspense } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api'
import { formatBytes } from '../format'
import { btnPrimary, btnSecondary, h1Class } from '../ui'
import { usePageTitle } from '../usePageTitle'

const PdfReader = lazy(() => import('../components/PdfReader'))

const OFFICE: Record<string, string> = {
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'Word document',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'PowerPoint presentation',
}

export default function MaterialPage() {
  const id = useParams().materialId ?? ''
  const q = useQuery({ queryKey: ['material', id], queryFn: () => api.material(id) })
  usePageTitle(q.data ? q.data.title : 'Material', q.data ? `${q.data.title}: ${q.data.type_name} for ${q.data.course_code} ${q.data.course_title}, shared on NorthShelf.` : undefined)

  if (q.isLoading) return <p className="text-muted">Loading…</p>
  if (q.isError || !q.data) {
    return (
      <div>
        <p className="font-display text-xl font-semibold text-ink">That material isn&apos;t available.</p>
        <p className="mt-2 text-soft">It may have been removed, or it may still be waiting for review.</p>
        <Link to="/browse" className={`${btnSecondary} mt-4`}>Browse all courses</Link>
      </div>
    )
  }

  const m = q.data
  const fileUrl = `/api/materials/${m.id}/file`
  const isPdf = m.mime_type === 'application/pdf'
  const isImage = m.mime_type.startsWith('image/')
  const office = OFFICE[m.mime_type]

  return (
    <div>
      <p className="text-sm text-muted">
        <Link to={`/courses/${m.course_id}`} className="underline underline-offset-4 hover:text-brand">
          {m.course_code} {m.course_title}
        </Link>
      </p>
      <h1 className={`${h1Class} mt-1`}>{m.title}</h1>
      <p className="mt-2 flex flex-wrap gap-x-4 text-sm text-muted">
        <span>{m.type_name}</span>
        {m.academic_year && <span>{m.academic_year}</span>}
        {m.term && <span>{m.term}</span>}
        <span>{m.language === 'fr' ? 'French' : 'English'}</span>
        <span>{formatBytes(m.file_size)}</span>
        <span>Shared by {m.uploader}</span>
      </p>
      {m.description && <p className="mt-3 max-w-2xl text-soft">{m.description}</p>}

      <div className="mt-4 flex flex-wrap gap-3">
        <a href={`/api/materials/${m.id}/download`} className={btnPrimary}>Download</a>
        {(isPdf || isImage) && (
          <a href={fileUrl} target="_blank" rel="noopener" className={btnSecondary}>Open in new tab</a>
        )}
      </div>

      <div className="mt-6">
        {isPdf && (
          <Suspense fallback={<p className="text-muted">Loading reader…</p>}>
            <PdfReader src={fileUrl} />
          </Suspense>
        )}
        {isImage && <img src={fileUrl} alt={m.title} className="mx-auto max-h-[85vh] max-w-full rounded-md ring-1 ring-line" />}
        {office && (
          <div className="rounded-lg border border-dashed border-line-strong px-6 py-10">
            <p className="font-display text-lg font-semibold text-ink">This is a {office}.</p>
            <p className="mt-1 max-w-md text-soft">
              Browsers can&apos;t show Word or PowerPoint files directly, so download it to open it in Word,
              PowerPoint, Google Docs or Pages. Uploaders can make a PDF version for easier online reading.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
