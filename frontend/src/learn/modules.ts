// The list of learning modules. Pure data, so the index page, sitemap and module pages agree.
export type Level = 'high_school' | 'college' | 'university'
export type Subject =
  | 'Computer science'
  | 'Mathematics'
  | 'Physics'
  | 'Chemistry'
  | 'Biology'
  | 'Economics'

export const SUBJECT_ORDER: Subject[] = [
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'Economics',
  'Computer science',
]

export interface ModuleMeta {
  slug: string
  title: string
  tagline: string
  summary: string
  subject: Subject
  level: Level
  minutes: number
}

export const LEVEL_NAME: Record<Level, string> = {
  high_school: 'High school',
  college: 'College',
  university: 'University',
}
export const LEVEL_COLOR: Record<Level, string> = {
  high_school: 'var(--lvl-high-school)',
  college: 'var(--lvl-college)',
  university: 'var(--lvl-university)',
}

export const MODULES: ModuleMeta[] = [
  {
    slug: 'recursion',
    title: 'Recursion, step by step',
    tagline: 'Watch the call stack grow and unwind.',
    summary:
      'Replay factorial, Fibonacci, list sums and Euclid’s algorithm one call at a time. See the call stack, the call tree, and why memoization turns an exponential algorithm into a linear one.',
    subject: 'Computer science',
    level: 'university',
    minutes: 15,
  },
  {
    slug: 'sorting',
    title: 'Sorting and Big-O',
    tagline: 'Count the work, then see how it grows.',
    summary:
      'Step through bubble, insertion, selection, merge and quick sort. Race them on the same data, then measure how the number of comparisons grows as the list gets longer.',
    subject: 'Computer science',
    level: 'university',
    minutes: 20,
  },
  {
    slug: 'graphs',
    title: 'Graphs: BFS and DFS',
    tagline: 'Two ways to explore a network, and why one finds shortest paths.',
    summary:
      'Step through breadth-first and depth-first search on trees, grids and graphs with loops. Watch the queue and the call stack, predict the next node to be visited, and compare the paths each search finds.',
    subject: 'Computer science',
    level: 'university',
    minutes: 25,
  },
  {
    slug: 'greedy',
    title: 'Greedy algorithms',
    tagline: 'Taking the best-looking option now: when that works and when it quietly fails.',
    summary:
      'Make change, schedule events and fill a knapsack by always grabbing what looks best. Find the inputs where greedy is exactly right, the ones where it is wrong, and what separates the two.',
    subject: 'Computer science',
    level: 'university',
    minutes: 25,
  },
  {
    slug: 'dynamic-programming',
    title: 'Dynamic programming',
    tagline: 'Fill the table, then trace back the answer.',
    summary:
      'Watch a table fill cell by cell for coin change, knapsack and longest common subsequence. See which earlier cells each answer depends on, then trace the table back to recover the solution.',
    subject: 'Computer science',
    level: 'university',
    minutes: 25,
  },
  {
    slug: 'np-hardness',
    title: 'NP-hardness: easy to check, hard to find',
    tagline: 'Why some problems blow up, and what “NP-hard” actually claims.',
    summary:
      'Check a proposed answer in a blink, then try to find one by searching. Watch subset sum and the travelling salesman problem explode with size, and compare a fast heuristic with the true optimum.',
    subject: 'Computer science',
    level: 'university',
    minutes: 25,
  },
  {
    slug: 'derivatives',
    title: 'The derivative as a slope',
    tagline: 'Shrink h and watch a secant become a tangent.',
    summary:
      'Drag a point along a curve and see the secant line turn into the tangent as h shrinks. The derivative graph is drawn beside it, and every claim is checked against the exact derivative.',
    subject: 'Mathematics',
    level: 'university',
    minutes: 15,
  },
  {
    slug: 'limits',
    title: 'Limits and continuity',
    tagline: 'Get a feel for ε and δ.',
    summary:
      'Explore holes, jumps, asymptotes and oscillation. Pick a candidate limit, set ε, and see whether a δ exists. Only the true limit survives every ε.',
    subject: 'Mathematics',
    level: 'university',
    minutes: 20,
  },
  {
    slug: 'integrals',
    title: 'Integrals as accumulated area',
    tagline: 'Slice the area, add it up, and watch the error shrink.',
    summary:
      'Approximate area with left, right, midpoint and trapezoid slices. See why more slices help, which rules improve faster, and how the area-so-far curve connects integrals back to derivatives.',
    subject: 'Mathematics',
    level: 'university',
    minutes: 25,
  },
  {
    slug: 'matrices',
    title: 'Matrices as transformations',
    tagline: 'See what a matrix does to the plane, then multiply with understanding.',
    summary:
      'Edit a 2 × 2 matrix and watch the grid stretch, turn, shear or collapse. See determinants as area, eigenvectors as directions that stay put, and matrix multiplication as doing one transformation after another.',
    subject: 'Mathematics',
    level: 'university',
    minutes: 30,
  },
  {
    slug: 'systems-of-equations',
    title: 'Systems of equations: where lines meet',
    tagline: 'A solution is a point that sits on both lines.',
    summary:
      'Drag the coefficients of two equations and watch the lines move. See why a system has one solution, none or infinitely many, then follow substitution and elimination step by step and check the answer in both equations.',
    subject: 'Mathematics',
    level: 'high_school',
    minutes: 20,
  },
  {
    slug: 'quadratics',
    title: 'Quadratics: parabola, roots and factoring',
    tagline: 'One function, three forms, and what the discriminant tells you.',
    summary:
      'Change a, b and c and watch the parabola, its vertex, axis and roots respond. Learn why the discriminant counts the roots, how to factor by finding a number pair, and how completing the square gives the vertex form.',
    subject: 'Mathematics',
    level: 'high_school',
    minutes: 30,
  },
  {
    slug: 'function-transformations',
    title: 'Transforming graphs: shifts, stretches and reflections',
    tagline: 'g(x) = a·f(b(x − h)) + k, one change at a time.',
    summary:
      'Pick a parent function and change a, b, h and k. Step through the transformation in the right order, follow key points from the parent to the image, and see why the signs inside the brackets feel backwards.',
    subject: 'Mathematics',
    level: 'high_school',
    minutes: 25,
  },
  {
    slug: 'trig-unit-circle',
    title: 'Trigonometry and the unit circle',
    tagline: 'Sine and cosine are just the coordinates of a point on a circle.',
    summary:
      'Move a point around the unit circle and watch sine, cosine and tangent change, with the triangle, the reference angle and the signs by quadrant. Learn the exact values of the special angles from two triangles, and solve trig equations by reading a graph.',
    subject: 'Mathematics',
    level: 'high_school',
    minutes: 35,
  },
  {
    slug: 'exponentials-logs',
    title: 'Exponential growth, decay and logarithms',
    tagline: 'Multiply by the same factor each step, and use logs to ask “how long?”',
    summary:
      'Compare linear growth (add the same amount) with exponential growth (multiply by the same factor). Model growth, decay and half-life, solve for time using logarithms, and see compound interest approach continuous growth.',
    subject: 'Mathematics',
    level: 'high_school',
    minutes: 30,
  },
  {
    slug: 'kinematics-graphs',
    title: 'Motion graphs: position, velocity, acceleration',
    tagline: 'Slope of one graph is the next graph; area goes the other way.',
    summary:
      'Watch a car, a thrown ball and a runner who turns around, with position, velocity and acceleration graphs side by side. See why slope gives the next graph and area gives the previous one, then pick the right “suvat” equation from the three quantities you know.',
    subject: 'Physics',
    level: 'high_school',
    minutes: 35,
  },
  {
    slug: 'projectile-motion',
    title: 'Projectile motion',
    tagline: 'Horizontal and vertical motion are independent.',
    summary:
      'Launch a projectile and split its velocity into a constant horizontal part and a vertical part that gravity changes. Explore launch angle and height, find the angle for maximum range, and compare Earth, Moon and Mars.',
    subject: 'Physics',
    level: 'high_school',
    minutes: 30,
  },
  {
    slug: 'forces-incline',
    title: 'Forces, free-body diagrams and inclines',
    tagline: 'Draw every force, resolve along the slope, then add them up.',
    summary:
      'Tilt a ramp and watch the weight split into a part along the slope and a part into it. See the normal force and friction respond, find the angle where the block starts to slide, and apply Newton’s second law to the net force.',
    subject: 'Physics',
    level: 'high_school',
    minutes: 35,
  },
  {
    slug: 'energy-conservation',
    title: 'Energy: kinetic, potential and conservation',
    tagline: 'Follow the energy instead of the forces.',
    summary:
      'Release a block on a hilly track and watch kinetic and potential energy trade places while the total stays fixed. Add friction to see where energy goes, then explore a mass on a spring and its simple harmonic motion.',
    subject: 'Physics',
    level: 'high_school',
    minutes: 35,
  },
  {
    slug: 'circuits',
    title: 'Circuits: Ohm’s law, series and parallel',
    tagline: 'Same current in series, same voltage in parallel.',
    summary:
      'Build series, parallel and mixed resistor circuits and see the current, voltage and power of each resistor. Learn how equivalent resistance works, why parallel branches lower it, and check that energy is conserved.',
    subject: 'Physics',
    level: 'high_school',
    minutes: 30,
  },
  {
    slug: 'stoichiometry',
    title: 'Moles, balancing and limiting reagents',
    tagline: 'Chemistry’s recipe math: grams → moles → moles → grams.',
    summary:
      'Compute molar masses from a formula, balance equations by conserving atoms, then use the mole map to convert between grams of reactant and product. Find the limiting reagent, the leftover, and the percent yield.',
    subject: 'Chemistry',
    level: 'high_school',
    minutes: 35,
  },
  {
    slug: 'gas-laws',
    title: 'Gas laws: pressure, volume, temperature',
    tagline: 'Why Kelvin matters, and how one equation contains all the gas laws.',
    summary:
      'Change the amount, volume and temperature of a gas and watch its pressure respond. See Boyle’s, Charles’s and Gay-Lussac’s laws as special cases of PV = nRT, why temperature must be in kelvin, and how partial pressures add.',
    subject: 'Chemistry',
    level: 'high_school',
    minutes: 30,
  },
  {
    slug: 'chemical-equilibrium',
    title: 'Chemical equilibrium and Le Chatelier',
    tagline: 'Compare Q with K to see which way a reaction will go.',
    summary:
      'Start a reversible reaction from any mixture and see an ICE table and the equilibrium concentrations. Use the reaction quotient Q to predict the direction, then disturb the equilibrium and watch it shift.',
    subject: 'Chemistry',
    level: 'high_school',
    minutes: 35,
  },
  {
    slug: 'ph-titration',
    title: 'pH, buffers and titration curves',
    tagline: 'Why weak acids give a different curve, and what a buffer really is.',
    summary:
      'Titrate a strong or a weak acid with a strong base and read the whole curve: the starting pH, the buffer region where pH equals pKa at the half-way point, the steep jump at equivalence, and the indicator that fits.',
    subject: 'Chemistry',
    level: 'high_school',
    minutes: 40,
  },
  {
    slug: 'reaction-kinetics',
    title: 'Reaction rates and rate laws',
    tagline: 'Zero, first or second order? Let the straight line decide.',
    summary:
      'See how concentration falls with time for zero-, first- and second-order reactions, why half-life behaves differently for each, and how to find the order from data by choosing the plot that is a straight line. Add temperature with the Arrhenius equation.',
    subject: 'Chemistry',
    level: 'high_school',
    minutes: 35,
  },
  {
    slug: 'rational-functions',
    title: 'Rational functions: asymptotes and holes',
    tagline: 'Why some graphs shoot off to infinity and others have a single point missing.',
    summary:
      'Factor, cancel and read the whole graph: zeros, vertical asymptotes, holes, and the horizontal or slant asymptote from comparing degrees. Change the function and watch each feature move.',
    subject: 'Mathematics',
    level: 'high_school',
    minutes: 35,
  },
  {
    slug: 'complex-numbers',
    title: 'Complex numbers in the plane',
    tagline: 'See i as a rotation: multiplication, polar form and roots as geometry.',
    summary:
      'Plot complex numbers, find modulus and argument, and see multiplication as rotate-and-scale. Then find all the nth roots of any number as the corners of a regular polygon.',
    subject: 'Mathematics',
    level: 'college',
    minutes: 35,
  },
  {
    slug: 'sequences-series',
    title: 'Sequences, series and convergence',
    tagline: 'When does adding infinitely many numbers give a finite answer?',
    summary:
      'Arithmetic and geometric sums, partial sums that settle or run away, the ratio and p-series tests, and Taylor polynomials that build e^x and sin x one term at a time.',
    subject: 'Mathematics',
    level: 'college',
    minutes: 40,
  },
  {
    slug: 'normal-distribution',
    title: 'The normal distribution and z-scores',
    tagline: 'Probability as area under the bell curve.',
    summary:
      'Shade any interval under a bell curve and read the probability, convert to z-scores to compare different scales, learn the 68-95-99.7 rule, and work backwards from percentiles.',
    subject: 'Mathematics',
    level: 'college',
    minutes: 35,
  },
  {
    slug: 'bayes-theorem',
    title: 'Bayes’ theorem and base rates',
    tagline: 'Why a 90% accurate test can still be wrong most of the time.',
    summary:
      'Use 10,000 imagined people to see why most positive tests for a rare condition are false alarms, and update the probability with repeated evidence. No formula memorising needed.',
    subject: 'Mathematics',
    level: 'college',
    minutes: 30,
  },
  {
    slug: 'punnett-squares',
    title: 'Punnett squares and inheritance',
    tagline: 'Predict the children of any cross, with one gene or two.',
    summary:
      'Build Punnett squares for monohybrid and dihybrid crosses, read genotype and phenotype ratios, run a test cross, and see how the product rule gives the same answer without the grid.',
    subject: 'Biology',
    level: 'high_school',
    minutes: 30,
  },
  {
    slug: 'protein-synthesis',
    title: 'DNA to protein: transcription, translation and mutations',
    tagline: 'Read a gene codon by codon, then break it and see what happens.',
    summary:
      'Transcribe DNA to mRNA, translate it with the real 64-codon table, and apply silent, missense, nonsense and frameshift mutations to a gene, including the sickle-cell change.',
    subject: 'Biology',
    level: 'high_school',
    minutes: 35,
  },
  {
    slug: 'hardy-weinberg',
    title: 'Hardy-Weinberg and allele frequencies',
    tagline: 'The baseline that shows when a population is evolving.',
    summary:
      'Turn allele frequencies into genotype frequencies with p² + 2pq + q², work backwards from a disease rate to the carrier rate, test data with chi-square, and watch selection change q over generations.',
    subject: 'Biology',
    level: 'high_school',
    minutes: 35,
  },
  {
    slug: 'population-growth',
    title: 'Population growth: exponential and logistic',
    tagline: 'Why growth is an S-curve, and why simple rules can be chaotic.',
    summary:
      'Compare exponential growth with the logistic model and its carrying capacity, find where growth is fastest, and explore the discrete logistic map from steady state to chaos.',
    subject: 'Biology',
    level: 'high_school',
    minutes: 30,
  },
  {
    slug: 'enzyme-kinetics',
    title: 'Enzyme kinetics: Michaelis-Menten and inhibition',
    tagline: 'Why enzymes saturate, and how inhibitors change the curve.',
    summary:
      'Explore the saturation curve, Vmax and Km, switch to the Lineweaver-Burk straight line, and compare competitive, noncompetitive and uncompetitive inhibitors.',
    subject: 'Biology',
    level: 'high_school',
    minutes: 35,
  },
  {
    slug: 'supply-demand',
    title: 'Supply and demand',
    tagline: 'How a price finds its level, and what happens when you shift or cap it.',
    summary:
      'Shift the demand and supply curves, find the equilibrium, see surpluses and shortages, and test price ceilings and floors with consumer and producer surplus drawn on the graph.',
    subject: 'Economics',
    level: 'high_school',
    minutes: 35,
  },
  {
    slug: 'elasticity',
    title: 'Price elasticity of demand',
    tagline: 'How strongly buyers react to price, and what it means for revenue.',
    summary:
      'Calculate elasticity with the midpoint method, see how it changes along a straight demand curve, and watch total revenue peak where elasticity is exactly one.',
    subject: 'Economics',
    level: 'high_school',
    minutes: 30,
  },
  {
    slug: 'taxes-surplus',
    title: 'Taxes, incidence and deadweight loss',
    tagline: 'Who really pays a tax, and what it costs the economy.',
    summary:
      'Impose a per-unit tax and see the wedge, tax revenue, deadweight loss and how the burden is split by the relative elasticities of buyers and sellers.',
    subject: 'Economics',
    level: 'college',
    minutes: 35,
  },
  {
    slug: 'firm-costs',
    title: 'Costs of the firm and profit maximisation',
    tagline: 'Why marginal cost cuts through the bottom of the average cost curves.',
    summary:
      'Build the MC, ATC, AVC and AFC curves, see why MC crosses the averages at their minimums, then decide how much to produce at a given price and when to shut down.',
    subject: 'Economics',
    level: 'college',
    minutes: 35,
  },
  {
    slug: 'spending-multiplier',
    title: 'The spending multiplier and the Keynesian cross',
    tagline: 'Why one dollar of spending can create several dollars of income.',
    summary:
      'Use the Keynesian cross to find equilibrium income, see the multiplier arise round by round, compare spending and tax multipliers, and watch output adjust toward equilibrium.',
    subject: 'Economics',
    level: 'college',
    minutes: 35,
  },
  {
    slug: 'momentum-collisions',
    title: 'Momentum, impulse and collisions',
    tagline: 'Why momentum survives every collision and energy does not.',
    summary:
      'Collide two carts with any masses, speeds and bounciness, watch momentum stay constant while kinetic energy is lost, and use a ballistic pendulum to see both conservation laws work in turn.',
    subject: 'Physics',
    level: 'college',
    minutes: 35,
  },
  {
    slug: 'calorimetry-hess',
    title: 'Calorimetry and Hess’s law',
    tagline: 'Measure heat, then calculate enthalpy without doing the experiment.',
    summary:
      'Mix water samples, read a coffee-cup calorimeter, and compute reaction enthalpies from enthalpies of formation, with the full table shown for six real reactions.',
    subject: 'Chemistry',
    level: 'college',
    minutes: 35,
  },
  {
    slug: 'gibbs-free-energy',
    title: 'Gibbs free energy and spontaneity',
    tagline: 'Why some reactions only happen when it is hot, and what K has to do with it.',
    summary:
      'Combine enthalpy and entropy into delta G, find the crossover temperature, connect delta G to the equilibrium constant, and see how K changes with temperature through the van’t Hoff equation.',
    subject: 'Chemistry',
    level: 'college',
    minutes: 40,
  },
  {
    slug: 'genetic-drift',
    title: 'Genetic drift',
    tagline: 'Evolution by chance: why small populations lose their variation.',
    summary:
      'Run twelve simulated populations side by side with the Wright-Fisher model, and see allele loss and fixation, the decay of heterozygosity, and why the fixation chance equals the starting frequency.',
    subject: 'Biology',
    level: 'college',
    minutes: 30,
  },
  {
    slug: 'consumer-choice',
    title: 'Consumer choice and indifference curves',
    tagline: 'Find the best bundle you can afford, and split a price change in two.',
    summary:
      'Draw the budget line and indifference curves, find the tangency where MRS equals the price ratio, and decompose a price change into substitution and income effects.',
    subject: 'Economics',
    level: 'college',
    minutes: 40,
  },
  {
    slug: 'monopoly',
    title: 'Monopoly and market power',
    tagline: 'Why one seller charges more, produces less, and wastes surplus.',
    summary:
      'Find the monopolist’s profit-maximising output from MR = MC on a graph, measure the deadweight loss, link the markup to elasticity, and compare with perfect price discrimination.',
    subject: 'Economics',
    level: 'college',
    minutes: 35,
  },
  {
    slug: 'drag-motion',
    title: 'Drag and terminal velocity',
    tagline: 'Solve the falling-body ODE and see why speed stops growing.',
    summary:
      'Solve m dv/dt = mg − kv² by separation of variables, compare with free fall and linear drag, and test skydivers, raindrops and baseballs.',
    subject: 'Physics',
    level: 'university',
    minutes: 40,
  },
  {
    slug: 'oscillators',
    title: 'Damped oscillators and resonance',
    tagline: 'Springs, shock absorbers and the roots that decide how they ring.',
    summary:
      'Derive the damped oscillator from Newton’s law, classify under-, critical and over-damping from the characteristic roots, and tune ζ and ω₀ on a live displacement graph.',
    subject: 'Physics',
    level: 'university',
    minutes: 40,
  },
  {
    slug: 'rc-transients',
    title: 'RC and RL transients',
    tagline: 'Why circuits take time, and where the energy goes.',
    summary:
      'Derive the first-order ODE for capacitor charging, explore the time constant, and show that exactly half the battery energy is lost as heat whatever the resistance.',
    subject: 'Physics',
    level: 'university',
    minutes: 40,
  },
  {
    slug: 'consecutive-reactions',
    title: 'Consecutive reactions and mechanisms',
    tagline: 'Intermediates, rate-determining steps and the steady-state approximation.',
    summary:
      'Solve A → B → C analytically, locate the intermediate’s maximum, and test the rate-determining-step and steady-state approximations against the exact answer.',
    subject: 'Chemistry',
    level: 'university',
    minutes: 40,
  },
  {
    slug: 'nernst-electrochemistry',
    title: 'Electrochemistry and the Nernst equation',
    tagline: 'From standard potentials to ΔG, K and a dying battery.',
    summary:
      'Build galvanic cells from a table of reduction potentials, link E° to ΔG° and K, and use the Nernst equation to see how concentrations change the voltage.',
    subject: 'Chemistry',
    level: 'university',
    minutes: 40,
  },
  {
    slug: 'lotka-volterra',
    title: 'Predator–prey dynamics',
    tagline: 'A nonlinear system with a conserved quantity and endless cycles.',
    summary:
      'Find equilibria, linearise, and use a conserved quantity to show why Lotka–Volterra populations cycle, with a live phase portrait and time series.',
    subject: 'Biology',
    level: 'university',
    minutes: 40,
  },
  {
    slug: 'hill-cooperativity',
    title: 'Cooperative binding and the Hill equation',
    tagline: 'Why haemoglobin behaves like a switch.',
    summary:
      'Derive the Hill equation and Hill plot, fit n and K, and compare cooperative and hyperbolic carriers on oxygen delivery.',
    subject: 'Biology',
    level: 'university',
    minutes: 35,
  },
  {
    slug: 'game-theory',
    title: 'Game theory and Nash equilibrium',
    tagline: 'Best responses, dominance and mixed strategies.',
    summary:
      'Explore four classic games, find pure and mixed Nash equilibria with best-response marking, and see the indifference principle at work.',
    subject: 'Economics',
    level: 'university',
    minutes: 40,
  },
  {
    slug: 'solow-growth',
    title: 'The Solow growth model',
    tagline: 'Saving, depreciation and why economies converge.',
    summary:
      'Derive the capital accumulation equation, find the steady state and convergence speed, and test saving rates against the golden rule.',
    subject: 'Economics',
    level: 'university',
    minutes: 40,
  },
  {
    slug: 'confidence-intervals',
    title: 'Confidence intervals and the CLT',
    tagline: 'What “95% confident” really means.',
    summary:
      'Draw 60 confidence intervals from a skewed population, compare t and z, check coverage, and compute sample size for a target margin of error.',
    subject: 'Mathematics',
    level: 'university',
    minutes: 40,
  },
  {
    slug: 'dfa',
    title: 'Deterministic finite automata',
    tagline: 'Machines with finite memory, and the languages they recognise.',
    summary:
      'Trace DFAs step by step on the diagram, design them from a language description, and combine them with complement and product constructions.',
    subject: 'Computer science',
    level: 'university',
    minutes: 45,
  },
  {
    slug: 'nfa-epsilon',
    title: 'NFAs, ε-NFAs and the subset construction',
    tagline: 'Guessing, parallel threads and why nondeterminism adds no power.',
    summary:
      'Run NFAs and ε-NFAs by tracking the set of possible states, compute ε-closures, and convert to a DFA with the subset construction (including the 2ⁿ blow-up).',
    subject: 'Computer science',
    level: 'university',
    minutes: 50,
  },
  {
    slug: 'regular-expressions',
    title: 'Regular expressions and finite automata',
    tagline: 'Kleene’s theorem in both directions, with live constructions.',
    summary:
      'Parse regular expressions, build the Thompson ε-NFA, compare with the DFA, and convert a DFA back to a regular expression by state elimination.',
    subject: 'Computer science',
    level: 'university',
    minutes: 50,
  },
  {
    slug: 'dfa-minimization',
    title: 'DFA minimization and Myhill–Nerode',
    tagline: 'Merging states that no string can tell apart.',
    summary:
      'Run the table-filling algorithm round by round, see the witness strings that separate states, and compare a DFA with its minimal form.',
    subject: 'Computer science',
    level: 'university',
    minutes: 45,
  },
  {
    slug: 'pumping-lemma',
    title: 'The pumping lemma for regular languages',
    tagline: 'Proving a language is not regular, as a game.',
    summary:
      'Play the pumping game against every legal split, see why the right string choice matters, and watch the lemma’s proof pump a DFA.',
    subject: 'Computer science',
    level: 'university',
    minutes: 50,
  },
  {
    slug: 'context-free-grammars',
    title: 'Context-free grammars, parse trees and CYK',
    tagline: 'Derivations, ambiguity, Chomsky normal form and parsing.',
    summary:
      'Edit a grammar, watch derivations and parse trees, count leftmost derivations to detect ambiguity, convert to Chomsky normal form and fill in the CYK table.',
    subject: 'Computer science',
    level: 'university',
    minutes: 55,
  },
  {
    slug: 'pushdown-automata',
    title: 'Pushdown automata',
    tagline: 'Finite automata plus a stack, and the link to grammars.',
    summary:
      'Step through pushdown automata with a visible stack, see why nondeterminism is essential, and convert a grammar into an equivalent PDA.',
    subject: 'Computer science',
    level: 'university',
    minutes: 50,
  },
  {
    slug: 'turing-machines',
    title: 'Turing machines and decidability',
    tagline: 'The model of computation, and what it cannot do.',
    summary:
      'Run Turing machines on a tape, tell deciding from recognising, build the diagonal argument yourself and follow the halting-problem proof.',
    subject: 'Computer science',
    level: 'university',
    minutes: 55,
  },
]

export const moduleBySlug = (slug: string | undefined) => MODULES.find((m) => m.slug === slug)
