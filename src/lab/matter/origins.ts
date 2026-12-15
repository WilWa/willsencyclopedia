export const BIG_BANG_HELIUM_BY_WEIGHT = 0.245

const HYDROGEN_ATOMIC_MASS = 1.008
const HELIUM_ATOMIC_MASS = 4.0026

export function hydrogenPerHelium(): number {
  const hydrogenByWeight = 1 - BIG_BANG_HELIUM_BY_WEIGHT
  return hydrogenByWeight / HYDROGEN_ATOMIC_MASS / (BIG_BANG_HELIUM_BY_WEIGHT / HELIUM_ATOMIC_MASS)
}

export interface Nucleus {
  readonly symbol: string
  readonly massNumber: number
  readonly kevPerParticle: number
}

// prettier-ignore
export const BINDING: readonly Nucleus[] = [
  { symbol: 'H', massNumber: 2, kevPerParticle: 1112.2831 },
  { symbol: 'He', massNumber: 4, kevPerParticle: 7073.9156 },
  { symbol: 'C', massNumber: 12, kevPerParticle: 7680.1446 },
  { symbol: 'O', massNumber: 16, kevPerParticle: 7976.2072 },
  { symbol: 'Ne', massNumber: 20, kevPerParticle: 8032.2412 },
  { symbol: 'Mg', massNumber: 24, kevPerParticle: 8260.7103 },
  { symbol: 'Si', massNumber: 28, kevPerParticle: 8447.7445 },
  { symbol: 'S', massNumber: 32, kevPerParticle: 8493.1301 },
  { symbol: 'Ca', massNumber: 40, kevPerParticle: 8551.3046 },
  { symbol: 'Fe', massNumber: 56, kevPerParticle: 8790.3563 },
  { symbol: 'Ni', massNumber: 62, kevPerParticle: 8794.5555 },
  { symbol: 'Kr', massNumber: 84, kevPerParticle: 8717.4473 },
  { symbol: 'Sn', massNumber: 120, kevPerParticle: 8504.488 },
  { symbol: 'Ba', massNumber: 138, kevPerParticle: 8393.4222 },
  { symbol: 'Pb', massNumber: 208, kevPerParticle: 7867.453 },
  { symbol: 'U', massNumber: 238, kevPerParticle: 7570.1262 },
]

export function tightestBound(): Nucleus {
  return BINDING.reduce((best, nucleus) => (nucleus.kevPerParticle > best.kevPerParticle ? nucleus : best))
}

export function bindingOf(symbol: string): Nucleus {
  const nucleus = BINDING.find((candidate) => candidate.symbol === symbol)
  if (!nucleus) throw new Error(`No binding energy for ${symbol}`)
  return nucleus
}

// A big star late in life, outermost layer first. Neon and magnesium layers are left out to keep it readable.
export const STAR_LAYERS = ['H', 'He', 'C', 'O', 'Si', 'Fe'] as const

export const ORIGIN_SOURCES = [
  'Helium from the Big Bang, 24.5% by weight: Particle Data Group, Review of Particle Physics, "Big-Bang nucleosynthesis".',
  'How tightly each nucleus is held (binding energy per particle): AME2020 atomic mass evaluation (Wang et al. 2021, Chinese Physics C 45:030003).',
  'Where each element was made: J. A. Johnson 2019, "Populating the periodic table", Science 363:474.',
] as const
