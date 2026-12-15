import { shellCounts } from './shells'

export const SILICON = 14
export const SILICON_LATTICE_NM = 0.5431020511
const ATOMS_PER_CUBE = 8
const CM_PER_NM = 1e-7
export const LOOSE_ELECTRONS_PER_CM3 = 9.65e9
export const NEIGHBOURS = 4

export function siliconAtomsPerCm3(): number {
  return ATOMS_PER_CUBE / (SILICON_LATTICE_NM * CM_PER_NM) ** 3
}

export function atomsPerLooseElectron(): number {
  return siliconAtomsPerCm3() / LOOSE_ELECTRONS_PER_CM3
}

// Each bond is a pair: one electron of its own, one from the neighbour.
export function outerCountInCrystal(): number {
  const own = shellCounts(SILICON).at(-1)!
  const fromNeighbours = NEIGHBOURS
  return own + fromNeighbours
}

export function neighbourCount(columns: number, rows: number, column: number, row: number): number {
  const steps = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]
  return steps.filter(([dx, dy]) => {
    const x = column + dx!
    const y = row + dy!
    return x >= 0 && x < columns && y >= 0 && y < rows
  }).length
}

export const SILICON_SOURCES = [
  'Silicon at room temperature (300 K), 9.65 × 10⁹ loose electrons per cm³: Altermatt et al. 2003, J. Appl. Phys. 93:1598.',
  'Silicon atoms, 5.0 × 10²² per cm³: from the lattice spacing 0.5431 nm (CODATA 2018), 8 atoms per cube.',
  'Copper has one loose electron per atom, as in step 9.',
] as const
