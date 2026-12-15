import { shellCounts } from './shells'

export const CHLORINE = 17
export const SODIUM = 11
export const FULL_OUTER_SHELL = 8

export const CHLORINE_BOND_NM = 0.1988
export const SALT_SPACING_NM = 0.282

const FIRST_FLAT_RING = 24
const FLAT_RING_SPACING = 17

export function flatRingRadius(shell: number): number {
  return FIRST_FLAT_RING + shell * FLAT_RING_SPACING
}

export function outerCount(atomicNumber: number): number {
  return shellCounts(atomicNumber).at(-1)!
}

// A shared pair sits in both outer shells at once, so each atom counts it.
export function outerCountWithOneSharedPair(atomicNumber: number): number {
  return outerCount(atomicNumber) + 1
}

export interface Ion {
  readonly shells: readonly number[]
  readonly charge: number
}

export function tradeOneElectron(giver: number, taker: number): { giver: Ion; taker: Ion } {
  const giverShells = shellCounts(giver)
  const takerShells = shellCounts(taker)
  const giverAfter =
    giverShells.at(-1) === 1 ? giverShells.slice(0, -1) : [...giverShells.slice(0, -1), giverShells.at(-1)! - 1]
  const takerAfter = [...takerShells.slice(0, -1), takerShells.at(-1)! + 1]
  return { giver: { shells: giverAfter, charge: +1 }, taker: { shells: takerAfter, charge: -1 } }
}

export interface GridIon {
  readonly column: number
  readonly row: number
  readonly charge: 1 | -1
}

export function saltGrid(columns: number, rows: number): GridIon[] {
  return Array.from({ length: rows }, (_, row) =>
    Array.from({ length: columns }, (_, column) => ({
      column,
      row,
      charge: (column + row) % 2 === 0 ? (1 as const) : (-1 as const),
    })),
  ).flat()
}

export const BOND_SOURCES = [
  'Chlorine–chlorine bond, 0.1988 nm: NIST Chemistry WebBook, constants of diatomic molecules (Huber & Herzberg 1979).',
  'Salt crystal, 0.282 nm from sodium to chlorine (cube edge 0.5640 nm): CRC Handbook of Chemistry and Physics.',
  'Shell counts: the 2, 8, 8 rule, as in steps 5 and 6.',
] as const
