// Levels and courses. A course is a short, ordered list of modules, so a student picks a
// level, then a course, and sees only the modules that belong to it. A module can appear in
// several courses (the same idea is taught in more than one place).
import { MODULES, SUBJECT_ORDER, type Level, type ModuleMeta, type Subject } from './modules'

export interface LevelInfo {
  id: Level
  slug: string
  name: string
  blurb: string
  examples: string
}

export const LEVELS: LevelInfo[] = [
  {
    id: 'high_school',
    slug: 'high-school',
    name: 'High school',
    blurb: 'Grades 9–12: algebra, functions, trigonometry, and the first physics, chemistry, biology and economics courses.',
    examples: 'Quadratics, projectile motion, stoichiometry, Punnett squares, supply and demand',
  },
  {
    id: 'college',
    slug: 'college',
    name: 'College',
    blurb: 'Diploma and technology programs: college algebra, statistics, introductory sciences, microeconomics.',
    examples: 'Rational functions, normal distribution, Newton’s laws, equilibrium, elasticity',
  },
  {
    id: 'university',
    slug: 'university',
    name: 'University',
    blurb: 'First- and second-year university: calculus, linear algebra, algorithms and the science and economics core.',
    examples: 'Limits, integrals, matrices, dynamic programming, NP-hardness',
  },
]

export interface Course {
  id: string
  level: Level
  subject: Subject
  title: string
  blurb: string
  modules: string[] // module slugs, in the order to study them
}

export const COURSES: Course[] = [
  // ---------- High school ----------
  { id: 'math-10', level: 'high_school', subject: 'Mathematics', title: 'Math 10: algebra and relations', blurb: 'Solving systems of equations and working with quadratics, the two topics most students find hardest in grade 10.', modules: ['systems-of-equations', 'quadratics'] },
  { id: 'functions-11', level: 'high_school', subject: 'Mathematics', title: 'Functions 11', blurb: 'Quadratic functions, how graphs transform, and exponential growth and decay.', modules: ['quadratics', 'function-transformations', 'exponentials-logs'] },
  { id: 'advanced-functions-12', level: 'high_school', subject: 'Mathematics', title: 'Advanced Functions 12 and Pre-Calculus', blurb: 'Trigonometry on the unit circle, transformations, rational functions, exponentials and logarithms, and series.', modules: ['trig-unit-circle', 'function-transformations', 'rational-functions', 'exponentials-logs', 'sequences-series'] },
  { id: 'physics-11', level: 'high_school', subject: 'Physics', title: 'Physics 11: motion and forces', blurb: 'Motion graphs, projectiles and Newton’s laws: the foundation for the rest of physics.', modules: ['kinematics-graphs', 'projectile-motion', 'forces-incline'] },
  { id: 'physics-12', level: 'high_school', subject: 'Physics', title: 'Physics 12: energy and circuits', blurb: 'Conservation of energy on tracks and springs, and series and parallel circuits.', modules: ['energy-conservation', 'circuits'] },
  { id: 'chemistry-11', level: 'high_school', subject: 'Chemistry', title: 'Chemistry 11: moles and gases', blurb: 'Balancing equations, limiting reagents and the gas laws.', modules: ['stoichiometry', 'gas-laws'] },
  { id: 'chemistry-12', level: 'high_school', subject: 'Chemistry', title: 'Chemistry 12: equilibrium, acids and rates', blurb: 'Equilibrium and Le Chatelier, pH and titration curves, and reaction rates.', modules: ['chemical-equilibrium', 'ph-titration', 'reaction-kinetics'] },
  { id: 'biology-11', level: 'high_school', subject: 'Biology', title: 'Biology 11: genetics and protein synthesis', blurb: 'Predicting offspring with Punnett squares, and reading DNA to build a protein.', modules: ['punnett-squares', 'protein-synthesis', 'population-growth'] },
  { id: 'biology-12', level: 'high_school', subject: 'Biology', title: 'Biology 12: evolution and enzymes', blurb: 'Hardy–Weinberg, natural selection, enzyme kinetics and population growth.', modules: ['hardy-weinberg', 'enzyme-kinetics', 'population-growth'] },
  { id: 'economics-12', level: 'high_school', subject: 'Economics', title: 'Economics (grades 11–12)', blurb: 'Supply and demand, and how sensitive buyers are to price.', modules: ['supply-demand', 'elasticity'] },

  // ---------- College ----------
  { id: 'college-algebra', level: 'college', subject: 'Mathematics', title: 'College algebra and trigonometry', blurb: 'Rational functions, complex numbers, exponentials and logarithms, trigonometry and series.', modules: ['rational-functions', 'complex-numbers', 'exponentials-logs', 'trig-unit-circle', 'sequences-series'] },
  { id: 'college-stats', level: 'college', subject: 'Mathematics', title: 'Statistics and probability', blurb: 'The normal distribution and z-scores, and Bayes’ theorem with natural frequencies.', modules: ['normal-distribution', 'bayes-theorem'] },
  { id: 'college-calculus', level: 'college', subject: 'Mathematics', title: 'Technical calculus', blurb: 'Limits, derivatives and integrals, taught visually.', modules: ['limits', 'derivatives', 'integrals'] },
  { id: 'college-physics-mechanics', level: 'college', subject: 'Physics', title: 'Introductory physics: mechanics', blurb: 'Kinematics, projectiles, forces on an incline and energy conservation.', modules: ['kinematics-graphs', 'projectile-motion', 'forces-incline', 'energy-conservation'] },
  { id: 'college-physics-electricity', level: 'college', subject: 'Physics', title: 'Introductory physics: electricity', blurb: 'Series and parallel circuits, Ohm’s law and power.', modules: ['circuits'] },
  { id: 'college-chemistry', level: 'college', subject: 'Chemistry', title: 'General chemistry', blurb: 'Stoichiometry, gases, equilibrium, acids and bases and kinetics.', modules: ['stoichiometry', 'gas-laws', 'chemical-equilibrium', 'ph-titration', 'reaction-kinetics'] },
  { id: 'college-biology', level: 'college', subject: 'Biology', title: 'General biology', blurb: 'Genetics, protein synthesis, evolution, populations and enzymes.', modules: ['punnett-squares', 'protein-synthesis', 'hardy-weinberg', 'population-growth', 'enzyme-kinetics'] },
  { id: 'college-micro', level: 'college', subject: 'Economics', title: 'Principles of microeconomics', blurb: 'Supply and demand, elasticity, taxes and efficiency, and a firm’s costs.', modules: ['supply-demand', 'elasticity', 'taxes-surplus', 'firm-costs'] },
  { id: 'college-macro', level: 'college', subject: 'Economics', title: 'Principles of macroeconomics', blurb: 'How a change in spending multiplies through the economy.', modules: ['spending-multiplier'] },
  { id: 'college-programming', level: 'college', subject: 'Computer science', title: 'Programming fundamentals', blurb: 'Recursion and sorting, with the cost of each approach made visible.', modules: ['recursion', 'sorting'] },

  // ---------- University ----------
  { id: 'calculus-1', level: 'university', subject: 'Mathematics', title: 'Calculus I', blurb: 'Limits and the derivative.', modules: ['limits', 'derivatives'] },
  { id: 'calculus-2', level: 'university', subject: 'Mathematics', title: 'Calculus II', blurb: 'Integrals and infinite series.', modules: ['integrals', 'sequences-series'] },
  { id: 'linear-algebra', level: 'university', subject: 'Mathematics', title: 'Linear algebra', blurb: 'Matrices as transformations, and complex numbers.', modules: ['matrices', 'complex-numbers'] },
  { id: 'statistics', level: 'university', subject: 'Mathematics', title: 'Introductory statistics', blurb: 'The normal distribution and Bayes’ theorem.', modules: ['normal-distribution', 'bayes-theorem'] },
  { id: 'physics-mechanics', level: 'university', subject: 'Physics', title: 'First-year physics: mechanics', blurb: 'Kinematics, projectiles, forces and energy.', modules: ['kinematics-graphs', 'projectile-motion', 'forces-incline', 'energy-conservation'] },
  { id: 'physics-electricity', level: 'university', subject: 'Physics', title: 'First-year physics: electricity', blurb: 'Circuits and Kirchhoff’s laws.', modules: ['circuits'] },
  { id: 'general-chemistry', level: 'university', subject: 'Chemistry', title: 'General chemistry', blurb: 'Stoichiometry, gases, equilibrium, acids and bases and kinetics.', modules: ['stoichiometry', 'gas-laws', 'chemical-equilibrium', 'ph-titration', 'reaction-kinetics'] },
  { id: 'intro-biology', level: 'university', subject: 'Biology', title: 'Introductory biology', blurb: 'Genetics, protein synthesis, population genetics and enzymes.', modules: ['punnett-squares', 'protein-synthesis', 'hardy-weinberg', 'population-growth', 'enzyme-kinetics'] },
  { id: 'microeconomics', level: 'university', subject: 'Economics', title: 'Microeconomics', blurb: 'Markets, elasticity, welfare and the firm.', modules: ['supply-demand', 'elasticity', 'taxes-surplus', 'firm-costs'] },
  { id: 'macroeconomics', level: 'university', subject: 'Economics', title: 'Macroeconomics', blurb: 'The spending multiplier.', modules: ['spending-multiplier'] },
  { id: 'data-structures', level: 'university', subject: 'Computer science', title: 'Data structures', blurb: 'Recursion, sorting and graph search.', modules: ['recursion', 'sorting', 'graphs'] },
  { id: 'algorithms', level: 'university', subject: 'Computer science', title: 'Design and analysis of algorithms', blurb: 'Greedy algorithms, dynamic programming and NP-hardness.', modules: ['greedy', 'dynamic-programming', 'np-hardness'] },
]

export const levelBySlug = (slug: string | undefined) => LEVELS.find((l) => l.slug === slug)
export const levelInfo = (level: Level) => LEVELS.find((l) => l.id === level)!

const have = (slug: string) => MODULES.some((m) => m.slug === slug)

/** The modules of a course that exist, in course order. */
export function modulesOf(course: Course): ModuleMeta[] {
  return course.modules.filter(have).map((s) => MODULES.find((m) => m.slug === s)!)
}

/** Courses of a level that have at least one module. */
export function coursesFor(level: Level): Course[] {
  return COURSES.filter((c) => c.level === level && modulesOf(c).length > 0)
}

export function courseFor(levelSlug: string | undefined, id: string | undefined): Course | undefined {
  const lv = levelBySlug(levelSlug)
  return lv && COURSES.find((c) => c.level === lv.id && c.id === id && modulesOf(c).length > 0)
}

/** Courses of a level grouped by subject, in a fixed subject order. */
export function groupedCourses(level: Level): { subject: Subject; courses: Course[] }[] {
  const all = coursesFor(level)
  return SUBJECT_ORDER.map((subject) => ({ subject, courses: all.filter((c) => c.subject === subject) })).filter(
    (g) => g.courses.length > 0,
  )
}

/** The course a module is "in" for breadcrumbs and the next link: first at its own level. */
export function primaryCourse(m: ModuleMeta): Course | undefined {
  return (
    COURSES.find((c) => c.level === m.level && c.modules.includes(m.slug)) ??
    COURSES.find((c) => c.modules.includes(m.slug))
  )
}

export const courseUrl = (c: Course) => `/learn/${levelInfo(c.level).slug}/${c.id}`
export const levelUrl = (l: Level) => `/learn/${levelInfo(l).slug}`
