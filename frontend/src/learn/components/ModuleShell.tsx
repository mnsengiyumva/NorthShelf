import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { h1Class, h2Class } from '../../ui'
import { usePageTitle } from '../../usePageTitle'
import { COURSES, courseUrl, levelUrl, modulesOf, primaryCourse } from '../catalog'
import { LEVEL_COLOR, LEVEL_NAME, type ModuleMeta } from '../modules'

export function LevelBadge({ level }: { level: ModuleMeta['level'] }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold text-ink"
      style={{ borderColor: LEVEL_COLOR[level] }}
    >
      <span className="h-2 w-2 rounded-full" style={{ background: LEVEL_COLOR[level] }} aria-hidden="true" />
      {LEVEL_NAME[level]}
    </span>
  )
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-lg border border-line bg-surface p-4 ${className}`}>{children}</div>
}

/** Readable running text for explanations. */
export function Prose({ children }: { children: ReactNode }) {
  return <div className="max-w-3xl space-y-3 leading-relaxed text-soft">{children}</div>
}

/** A tinted call-out for a key idea, a worked example or a common mistake. */
export function Note({ title, tone = 'idea', children }: { title: string; tone?: 'idea' | 'warn' | 'example'; children: ReactNode }) {
  const bg = tone === 'warn' ? 'bg-warn-soft' : tone === 'example' ? 'bg-ok-soft' : 'bg-brand-soft'
  return (
    <aside className={`max-w-3xl rounded-lg border border-line p-4 ${bg}`}>
      <p className="text-sm font-semibold text-ink">{title}</p>
      <div className="mt-1 space-y-2 text-sm leading-relaxed text-soft">{children}</div>
    </aside>
  )
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className={h2Class}>{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  )
}

export default function ModuleShell({ meta, children }: { meta: ModuleMeta; children: ReactNode }) {
  usePageTitle(meta.title, `${meta.tagline} ${meta.summary}`)
  const course = primaryCourse(meta)
  const siblings = course ? modulesOf(course) : []
  const i = siblings.findIndex((m) => m.slug === meta.slug)
  const next = i >= 0 && i < siblings.length - 1 ? siblings[i + 1] : undefined
  return (
    <div>
      <p className="text-sm text-muted">
        <Link to="/learn" className="underline underline-offset-4 hover:text-ink">
          Learn
        </Link>{' '}
        /{' '}
        <Link to={levelUrl(meta.level)} className="underline underline-offset-4 hover:text-ink">
          {LEVEL_NAME[meta.level]}
        </Link>
        {course && (
          <>
            {' '}
            /{' '}
            <Link to={courseUrl(course)} className="underline underline-offset-4 hover:text-ink">
              {course.title}
            </Link>
          </>
        )}{' '}
        / {meta.title}
      </p>
      <h1 className={`${h1Class} mt-2`}>{meta.title}</h1>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-soft">
        <LevelBadge level={meta.level} />
        <span>{meta.subject}</span>
        <span aria-hidden="true">·</span>
        <span>about {meta.minutes} minutes</span>
        <span aria-hidden="true">·</span>
        <span>Fits courses like: {COURSES.filter((c) => c.level === meta.level && c.modules.includes(meta.slug)).map((c) => c.title).join(', ')}</span>
      </div>
      <p className="mt-4 max-w-3xl text-lg leading-relaxed text-soft">{meta.summary}</p>

      {children}

      <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 text-sm">
        <p className="text-soft">
          Something unclear or wrong?{' '}
          <Link to="/contact#problem" className="text-brand underline underline-offset-4">
            Tell us
          </Link>
          . We check reports quickly.
        </p>
        {next ? (
          <Link to={`/learn/${next.slug}`} className="font-medium text-brand underline underline-offset-4">
            Next in {course!.title}: {next.title} →
          </Link>
        ) : course ? (
          <Link to={courseUrl(course)} className="font-medium text-brand underline underline-offset-4">
            Back to {course.title} →
          </Link>
        ) : null}
      </div>
    </div>
  )
}
