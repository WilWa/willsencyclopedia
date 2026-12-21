import { configurationOf, effectiveCharge, effectiveN, subshellName, type Subshell } from './electronConfig'

export type Random = () => number
export interface Dot {
  x: number
  y: number
  z: number
}

/** A seeded random number source (mulberry32), so a cloud can be drawn the same way twice. */
export function seededRandom(seed: number): Random {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function normal(random: Random): number {
  const u = 1 - random()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * random())
}

// Marsaglia and Tsang's method; shapes here are always above 1.
function gamma(shape: number, random: Random): number {
  const d = shape - 1 / 3
  const c = 1 / Math.sqrt(9 * d)
  for (;;) {
    const x = normal(random)
    const v = (1 + c * x) ** 3
    if (v <= 0) continue
    if (Math.log(random()) < 0.5 * x * x + d - d * v + d * Math.log(v)) return d * v
  }
}

type Direction = { x: number; y: number; z: number }
type AngularShape = (direction: Direction) => number

// The real orbital shapes, one per orbital of a subshell; only their squared size matters for where dots land.
const SHAPES: readonly (readonly AngularShape[])[] = [
  [() => 1],
  [({ x }) => x, ({ y }) => y, ({ z }) => z],
  [
    ({ x, y }) => x * x - y * y,
    ({ x, y }) => 2 * x * y,
    ({ x, z }) => 2 * x * z,
    ({ y, z }) => 2 * y * z,
    ({ z }) => (3 * z * z - 1) / Math.sqrt(3),
  ],
  [
    ({ x, y }) => x * (x * x - 3 * y * y),
    ({ x, y }) => y * (3 * x * x - y * y),
    ({ x, y, z }) => z * (x * x - y * y) * Math.sqrt(6),
    ({ x, y, z }) => x * y * z * 2 * Math.sqrt(6),
    ({ x, z }) => x * (5 * z * z - 1) * Math.sqrt(3 / 5),
    ({ y, z }) => y * (5 * z * z - 1) * Math.sqrt(3 / 5),
    ({ z }) => z * (5 * z * z - 3) * Math.sqrt(2 / 5),
  ],
]
// No shape above squares to more than 1.6, so 2 bounds them all.
const SHAPE_PEAK = 2

export const orbitalsIn = (l: number): number => SHAPES[l]!.length

function randomDirection(random: Random): Direction {
  const z = 2 * random() - 1
  const turn = 2 * Math.PI * random()
  const across = Math.sqrt(1 - z * z)
  return { x: across * Math.cos(turn), y: across * Math.sin(turn), z }
}

function directionIn(shape: AngularShape, random: Random): Direction {
  for (;;) {
    const direction = randomDirection(random)
    if (random() * SHAPE_PEAK < shape(direction) ** 2) return direction
  }
}

/** Slater's orbital size: how fast the cloud thins out, per Bohr radius. */
export function fallOff(atomicNumber: number, subshell: { n: number; l: number }): number {
  return effectiveCharge(atomicNumber, subshell) / effectiveN(subshell.n)
}

/** Where one electron of this orbital is likely to be, in Bohr radii, picked at random by likelihood. */
export function sampleOrbital(
  atomicNumber: number,
  subshell: { n: number; l: number },
  orbital: number,
  random: Random,
): Dot {
  const shape = SHAPES[subshell.l]![orbital]!
  // Slater's radial likelihood r^(2n*) e^(-2ζr) is a gamma distribution.
  const r = gamma(2 * effectiveN(subshell.n) + 1, random) / (2 * fallOff(atomicNumber, subshell))
  const { x, y, z } = directionIn(shape, random)
  return { x: x * r, y: y * r, z: z * r }
}

/** Which orbital of the subshell each electron sits in: one per orbital first, then pairs (Hund's rule). */
export function electronsPerOrbital({ l, electrons }: Subshell): number[] {
  const orbitals = orbitalsIn(l)
  return Array.from(
    { length: orbitals },
    (_, orbital) => (orbital < electrons ? 1 : 0) + (orbital < electrons - orbitals ? 1 : 0),
  )
}

export interface CloudDot extends Dot {
  subshell: string
}

/** Dots for the whole atom: the same number for every electron, so a crowded subshell looks denser. */
export function sampleAtom(atomicNumber: number, dotsPerElectron: number, random: Random): CloudDot[] {
  return configurationOf(atomicNumber).flatMap((subshell) =>
    electronsPerOrbital(subshell).flatMap((count, orbital) =>
      Array.from({ length: count * dotsPerElectron }, () => ({
        ...sampleOrbital(atomicNumber, subshell, orbital, random),
        subshell: subshellName(subshell),
      })),
    ),
  )
}

/** How far out the outermost subshell's cloud reaches, holding nearly all of it, in Bohr radii. */
export function atomReach(atomicNumber: number): number {
  return Math.max(
    ...configurationOf(atomicNumber).map((subshell) => {
      const shape = 2 * effectiveN(subshell.n) + 1
      return (shape + 3 * Math.sqrt(shape)) / (2 * fallOff(atomicNumber, subshell))
    }),
  )
}
