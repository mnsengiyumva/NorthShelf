import { Link } from 'react-router-dom'
import { coursesFor, LEVELS, modulesOf } from '../learn/catalog'
import { LEVEL_COLOR } from '../learn/modules'
import { h1Class } from '../ui'
import { usePageTitle } from '../usePageTitle'

export default function Learn() {
  usePageTitle(
    'Learn by experimenting',
    'Interactive explainers for high school, college and university students in mathematics, physics, chemistry, biology, economics and computer science. Choose your level, pick a course, then experiment.',
  )
  return (
    <div>
      <h1 className={h1Class}>Learn by experimenting</h1>
      <p className="mt-4 max-w-3xl text-lg leading-relaxed text-soft">
        Past papers show you what questions look like. These modules help you understand why the answers are what they are. Change the input, predict what will happen, watch it happen, then check yourself. Nothing here to memorize.
      </p>
      <h2 className="mt-10 font-display text-2xl font-semibold text-ink">Choose your level</h2>
      <ul className="mt-4 grid gap-4 md:grid-cols-3">
        {LEVELS.map((l) => {
          const courses = coursesFor(l.id)
          const count = new Set(courses.flatMap((c) => modulesOf(c).map((m) => m.slug))).size
          return (
            <li key={l.id}>
              <Link
                to={`/learn/${l.slug}`}
                className="flex h-full flex-col rounded-lg border border-line border-t-4 bg-surface p-5 transition hover:border-brand hover:shadow-sm"
                style={{ borderTopColor: LEVEL_COLOR[l.id] }}
              >
                <h3 className="font-display text-2xl font-semibold text-ink">{l.name}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-soft">{l.blurb}</p>
                <p className="mt-3 text-xs text-muted">e.g. {l.examples}</p>
                <p className="mt-3 text-sm font-medium text-brand">
                  {courses.length} courses · {count} modules →
                </p>
              </Link>
            </li>
          )
        })}
      </ul>
      <p className="mt-8 max-w-3xl text-sm text-muted">
        Not sure which level? Start with the one that matches your current course name. Many modules appear at more than one level because the idea is the same. If something is unclear or wrong, or you want a topic covered,{' '}
        <Link to="/contact#problem" className="text-brand underline underline-offset-4">
          tell us
        </Link>
        .
      </p>
    </div>
  )
}
