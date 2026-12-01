import { Link } from 'react-router-dom'
import { courseUrl, groupedCourses, levelBySlug, modulesOf } from '../learn/catalog'
import { LEVEL_COLOR } from '../learn/modules'
import { h1Class } from '../ui'
import { usePageTitle } from '../usePageTitle'
import NotFound from './NotFound'

export default function LearnLevel({ levelSlug }: { levelSlug: string }) {
  const lv = levelBySlug(levelSlug)
  usePageTitle(lv ? `${lv.name} learning modules` : 'Learn', lv ? `Interactive ${lv.name.toLowerCase()} modules by course. ${lv.blurb}` : undefined)
  if (!lv) return <NotFound />
  const groups = groupedCourses(lv.id)
  return (
    <div>
      <p className="text-sm text-muted">
        <Link to="/learn" className="underline underline-offset-4 hover:text-ink">
          Learn
        </Link>{' '}
        / {lv.name}
      </p>
      <h1 className={`${h1Class} mt-2`}>{lv.name}</h1>
      <p className="mt-4 max-w-3xl text-lg leading-relaxed text-soft">{lv.blurb} Pick your course to see its modules.</p>
      <nav aria-label="Other levels" className="mt-3 text-sm text-soft">
        Switch level:{' '}
        {(['high-school', 'college', 'university'] as const)
          .filter((s) => s !== lv.slug)
          .map((s, i) => (
            <span key={s}>
              {i > 0 && ' · '}
              <Link to={`/learn/${s}`} className="text-brand underline underline-offset-4">
                {s === 'high-school' ? 'High school' : s === 'college' ? 'College' : 'University'}
              </Link>
            </span>
          ))}
      </nav>
      {groups.map((g) => (
        <section key={g.subject} className="mt-10" aria-labelledby={`s-${g.subject}`}>
          <h2 id={`s-${g.subject}`} className="font-display text-2xl font-semibold text-ink">
            {g.subject}
          </h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {g.courses.map((c) => {
              const mods = modulesOf(c)
              return (
                <li key={c.id}>
                  <Link
                    to={courseUrl(c)}
                    className="flex h-full flex-col rounded-lg border border-line border-l-4 bg-surface p-5 transition hover:border-brand hover:shadow-sm"
                    style={{ borderLeftColor: LEVEL_COLOR[lv.id] }}
                  >
                    <h3 className="font-display text-xl font-semibold text-ink">{c.title}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-soft">{c.blurb}</p>
                    <p className="mt-3 text-xs text-muted">
                      {mods.length} {mods.length === 1 ? 'module' : 'modules'} · {mods.reduce((a, m) => a + m.minutes, 0)} minutes
                    </p>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}
