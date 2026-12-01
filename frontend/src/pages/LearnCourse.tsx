import { Link } from 'react-router-dom'
import { courseFor, levelBySlug, modulesOf } from '../learn/catalog'
import { h1Class } from '../ui'
import { usePageTitle } from '../usePageTitle'
import NotFound from './NotFound'

export default function LearnCourse({ levelSlug, courseId }: { levelSlug: string; courseId: string }) {
  const course = courseFor(levelSlug, courseId)
  const lv = levelBySlug(levelSlug)
  usePageTitle(course ? `${course.title}: interactive modules` : 'Learn', course?.blurb)
  if (!course || !lv) return <NotFound />
  const mods = modulesOf(course)
  return (
    <div>
      <p className="text-sm text-muted">
        <Link to="/learn" className="underline underline-offset-4 hover:text-ink">
          Learn
        </Link>{' '}
        /{' '}
        <Link to={`/learn/${lv.slug}`} className="underline underline-offset-4 hover:text-ink">
          {lv.name}
        </Link>{' '}
        / {course.title}
      </p>
      <h1 className={`${h1Class} mt-2`}>{course.title}</h1>
      <p className="mt-4 max-w-3xl text-lg leading-relaxed text-soft">{course.blurb}</p>
      <p className="mt-2 text-sm text-muted">
        {course.subject} · {mods.length} {mods.length === 1 ? 'module' : 'modules'} · study them in order, or jump to the one you are stuck on.
      </p>
      <ol className="mt-8 space-y-4">
        {mods.map((m, i) => (
          <li key={m.slug}>
            <Link
              to={`/learn/${m.slug}`}
              className="flex gap-4 rounded-lg border border-line bg-surface p-5 transition hover:border-brand hover:shadow-sm"
            >
              <span className="font-display text-3xl font-semibold text-muted" aria-hidden="true">
                {i + 1}
              </span>
              <span className="block">
                <span className="block font-display text-xl font-semibold text-ink">{m.title}</span>
                <span className="mt-1 block text-sm font-medium text-brand">{m.tagline}</span>
                <span className="mt-2 block text-sm leading-relaxed text-soft">{m.summary}</span>
                <span className="mt-2 block text-xs text-muted">About {m.minutes} minutes</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  )
}
