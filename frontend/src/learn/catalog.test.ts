import { describe, expect, it } from 'vitest'
import { COURSES, courseUrl, coursesFor, groupedCourses, LEVELS, levelUrl, modulesOf, primaryCourse } from './catalog'
import { MODULES } from './modules'
import src from './LearnModule.tsx?raw'
import seo from '../../../backend/app/routers/seo.py?raw'

describe('learn catalog', () => {
  it('module slugs are unique and not reserved for level pages', () => {
    const slugs = MODULES.map((m) => m.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const l of LEVELS) expect(slugs).not.toContain(l.slug)
  })
  it('course ids are unique within a level', () => {
    for (const l of LEVELS) {
      const ids = COURSES.filter((c) => c.level === l.id).map((c) => c.id)
      expect(new Set(ids).size).toBe(ids.length)
    }
  })
  it('every course module exists, and every module belongs to a course', () => {
    const slugs = new Set(MODULES.map((m) => m.slug))
    for (const c of COURSES) for (const s of c.modules) expect(slugs, `${c.id} -> ${s}`).toContain(s)
    for (const m of MODULES) expect(primaryCourse(m), m.slug).toBeDefined()
  })
  it('every module has a page component registered', () => {
    for (const m of MODULES) expect(src.includes(`'${m.slug}'`) || src.includes(`  ${m.slug}:`), m.slug).toBe(true)
  })
  it('a module is listed in a course at its own level', () => {
    for (const m of MODULES) {
      const own = COURSES.filter((c) => c.level === m.level && c.modules.includes(m.slug))
      expect(own.length, `${m.slug} at ${m.level}`).toBeGreaterThan(0)
    }
  })
  it('a course lists only modules written for its own level', () => {
    for (const c of COURSES) for (const s of c.modules) expect(MODULES.find((m) => m.slug === s)?.level, `${c.id} -> ${s}`).toBe(c.level)
  })
  it('every level has courses, grouped by subject, and URLs are well formed', () => {
    for (const l of LEVELS) {
      expect(coursesFor(l.id).length).toBeGreaterThan(0)
      const groups = groupedCourses(l.id)
      expect(groups.flatMap((g) => g.courses).length).toBe(coursesFor(l.id).length)
      expect(levelUrl(l.id)).toBe(`/learn/${l.slug}`)
    }
    for (const c of COURSES) {
      if (modulesOf(c).length) expect(courseUrl(c)).toMatch(/^\/learn\/(high-school|college|university)\/[a-z0-9-]+$/)
    }
  })
  it('the sitemap lists every module, level page and course page', () => {
    const expected = [
      ...MODULES.map((m) => `/learn/${m.slug}`),
      ...LEVELS.map((l) => levelUrl(l.id)),
      ...COURSES.filter((c) => modulesOf(c).length).map((c) => courseUrl(c)),
    ]
    for (const p of expected) expect(seo.includes(`"${p}"`), `seo.py is missing ${p}`).toBe(true)
  })
})
