import { lazy, Suspense, type ComponentType, type LazyExoticComponent } from 'react'
import { useParams } from 'react-router-dom'
import LearnCourse from '../pages/LearnCourse'
import LearnLevel from '../pages/LearnLevel'
import NotFound from '../pages/NotFound'
import { levelBySlug } from './catalog'
import { moduleBySlug } from './modules'

const COMPONENTS: Record<string, LazyExoticComponent<ComponentType>> = {
  recursion: lazy(() => import('./modules/RecursionModule')),
  sorting: lazy(() => import('./modules/SortingModule')),
  graphs: lazy(() => import('./modules/GraphsModule')),
  greedy: lazy(() => import('./modules/GreedyModule')),
  'dynamic-programming': lazy(() => import('./modules/DynamicModule')),
  'np-hardness': lazy(() => import('./modules/NpModule')),
  derivatives: lazy(() => import('./modules/DerivativesModule')),
  limits: lazy(() => import('./modules/LimitsModule')),
  integrals: lazy(() => import('./modules/IntegralsModule')),
  matrices: lazy(() => import('./modules/MatricesModule')),
  quadratics: lazy(() => import('./modules/QuadraticsModule')),
  'function-transformations': lazy(() => import('./modules/TransformationsModule')),
  'trig-unit-circle': lazy(() => import('./modules/TrigModule')),
  'exponentials-logs': lazy(() => import('./modules/ExponentialsModule')),
  'kinematics-graphs': lazy(() => import('./modules/KinematicsModule')),
  'projectile-motion': lazy(() => import('./modules/ProjectileModule')),
  'forces-incline': lazy(() => import('./modules/ForcesModule')),
  'energy-conservation': lazy(() => import('./modules/EnergyModule')),
  circuits: lazy(() => import('./modules/CircuitsModule')),
  stoichiometry: lazy(() => import('./modules/StoichiometryModule')),
  'gas-laws': lazy(() => import('./modules/GasLawsModule')),
  'chemical-equilibrium': lazy(() => import('./modules/EquilibriumModule')),
  'ph-titration': lazy(() => import('./modules/TitrationModule')),
  'reaction-kinetics': lazy(() => import('./modules/KineticsModule')),
  'rational-functions': lazy(() => import('./modules/RationalModule')),
  'complex-numbers': lazy(() => import('./modules/ComplexModule')),
  'normal-distribution': lazy(() => import('./modules/NormalModule')),
  'bayes-theorem': lazy(() => import('./modules/BayesModule')),
  'sequences-series': lazy(() => import('./modules/SeriesModule')),
  'punnett-squares': lazy(() => import('./modules/PunnettModule')),
  'protein-synthesis': lazy(() => import('./modules/ProteinModule')),
  'hardy-weinberg': lazy(() => import('./modules/HardyWeinbergModule')),
  'population-growth': lazy(() => import('./modules/PopulationModule')),
  'enzyme-kinetics': lazy(() => import('./modules/EnzymeModule')),
  'supply-demand': lazy(() => import('./modules/SupplyDemandModule')),
  'elasticity': lazy(() => import('./modules/ElasticityModule')),
  'taxes-surplus': lazy(() => import('./modules/TaxesModule')),
  'firm-costs': lazy(() => import('./modules/FirmCostsModule')),
  'spending-multiplier': lazy(() => import('./modules/MultiplierModule')),
  'drag-motion': lazy(() => import('./modules/DragModule')),
  'oscillators': lazy(() => import('./modules/OscillatorsModule')),
  'rc-transients': lazy(() => import('./modules/RcModule')),
  'consecutive-reactions': lazy(() => import('./modules/ConsecutiveModule')),
  'nernst-electrochemistry': lazy(() => import('./modules/NernstModule')),
  'lotka-volterra': lazy(() => import('./modules/LotkaVolterraModule')),
  'hill-cooperativity': lazy(() => import('./modules/HillModule')),
  'game-theory': lazy(() => import('./modules/GameTheoryModule')),
  'solow-growth': lazy(() => import('./modules/SolowModule')),
  'confidence-intervals': lazy(() => import('./modules/ConfidenceIntervalsModule')),
  'dfa': lazy(() => import('./modules/DfaModule')),
  'nfa-epsilon': lazy(() => import('./modules/NfaModule')),
  'regular-expressions': lazy(() => import('./modules/RegexModule')),
  'dfa-minimization': lazy(() => import('./modules/MinimizationModule')),
  'pumping-lemma': lazy(() => import('./modules/PumpingModule')),
  'context-free-grammars': lazy(() => import('./modules/CfgModule')),
  'pushdown-automata': lazy(() => import('./modules/PdaModule')),
  'turing-machines': lazy(() => import('./modules/TuringModule')),
  'momentum-collisions': lazy(() => import('./modules/MomentumModule')),
  'calorimetry-hess': lazy(() => import('./modules/CalorimetryModule')),
  'gibbs-free-energy': lazy(() => import('./modules/GibbsModule')),
  'genetic-drift': lazy(() => import('./modules/DriftModule')),
  'consumer-choice': lazy(() => import('./modules/ConsumerModule')),
  'monopoly': lazy(() => import('./modules/MonopolyModule')),
  'systems-of-equations': lazy(() => import('./modules/SystemsModule')),
}

/** /learn/:slug is either a level page (high-school, college, university) or a module. */
export default function LearnModule() {
  const { slug } = useParams()
  if (levelBySlug(slug)) return <LearnLevel levelSlug={slug!} />
  return <ModulePage slug={slug} />
}

export function LearnCourseRoute() {
  const { level, course } = useParams()
  return <LearnCourse levelSlug={level ?? ''} courseId={course ?? ''} />
}

function ModulePage({ slug }: { slug: string | undefined }) {
  const meta = moduleBySlug(slug)
  const Component = meta ? COMPONENTS[meta.slug] : undefined
  if (!meta || !Component) return <NotFound />
  return (
    <Suspense fallback={<p className="text-muted">Loading…</p>}>
      <Component />
    </Suspense>
  )
}
