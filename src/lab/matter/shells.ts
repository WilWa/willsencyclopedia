/** The first twenty elements, in order of how many protons (and so electrons) they have. */
export const ELEMENTS = [
  { symbol: 'H', name: 'Hydrogen' },
  { symbol: 'He', name: 'Helium' },
  { symbol: 'Li', name: 'Lithium' },
  { symbol: 'Be', name: 'Beryllium' },
  { symbol: 'B', name: 'Boron' },
  { symbol: 'C', name: 'Carbon' },
  { symbol: 'N', name: 'Nitrogen' },
  { symbol: 'O', name: 'Oxygen' },
  { symbol: 'F', name: 'Fluorine' },
  { symbol: 'Ne', name: 'Neon' },
  { symbol: 'Na', name: 'Sodium' },
  { symbol: 'Mg', name: 'Magnesium' },
  { symbol: 'Al', name: 'Aluminium' },
  { symbol: 'Si', name: 'Silicon' },
  { symbol: 'P', name: 'Phosphorus' },
  { symbol: 'S', name: 'Sulfur' },
  { symbol: 'Cl', name: 'Chlorine' },
  { symbol: 'Ar', name: 'Argon' },
  { symbol: 'K', name: 'Potassium' },
  { symbol: 'Ca', name: 'Calcium' },
] as const

// The simple school rule (2, 8, 8, then 2) holds exactly for the first twenty elements; past calcium it breaks.
export const SHELL_CAPACITIES = [2, 8, 8, 2] as const
export const LAST_SIMPLE_ELEMENT = ELEMENTS.length

export function element(atomicNumber: number): (typeof ELEMENTS)[number] {
  const found = ELEMENTS[atomicNumber - 1]
  if (!found) throw new RangeError(`Only elements 1 to ${LAST_SIMPLE_ELEMENT} follow the simple shell rule`)
  return found
}

/** How many electrons sit in each shell, innermost first. */
export function shellCounts(atomicNumber: number): number[] {
  element(atomicNumber)
  const counts: number[] = []
  let left = atomicNumber
  for (const capacity of SHELL_CAPACITIES) {
    if (left === 0) break
    const placed = Math.min(capacity, left)
    counts.push(placed)
    left -= placed
  }
  return counts
}

export const NUCLEUS_RADIUS = 20
const FIRST_SHELL_RADIUS = 44
const SHELL_SPACING = 30

export function shellRadius(shell: number): number {
  return FIRST_SHELL_RADIUS + shell * SHELL_SPACING
}
