export type OrbitalLetter = 's' | 'p' | 'd' | 'f'

export interface Subshell {
  n: number
  l: number
  electrons: number
}

const LETTERS: readonly OrbitalLetter[] = ['s', 'p', 'd', 'f']
const HIGHEST_L = 3
const HIGHEST_N = 7
const HEAVIEST = 118

export const letterOf = (l: number): OrbitalLetter => LETTERS[l]!
export const capacityOf = (l: number): number => 2 * (2 * l + 1)
export const subshellName = ({ n, l }: { n: number; l: number }): string => `${n}${letterOf(l)}`

// Filling order by n + l, then n (the Madelung rule).
const FILLING_ORDER = Array.from({ length: HIGHEST_N }, (_, i) => i + 1)
  .flatMap((n) => Array.from({ length: Math.min(n, HIGHEST_L + 1) }, (_, l) => ({ n, l })))
  .sort((a, b) => a.n + a.l - (b.n + b.l) || a.n - b.n)

// Ground states that break the filling rule, as NIST lists them; past lawrencium the configurations are predictions.
const EXCEPTIONS: Readonly<Record<number, Record<string, number>>> = {
  24: { '3d': 5, '4s': 1 },
  29: { '3d': 10, '4s': 1 },
  41: { '4d': 4, '5s': 1 },
  42: { '4d': 5, '5s': 1 },
  44: { '4d': 7, '5s': 1 },
  45: { '4d': 8, '5s': 1 },
  46: { '4d': 10, '5s': 0 },
  47: { '4d': 10, '5s': 1 },
  57: { '4f': 0, '5d': 1 },
  58: { '4f': 1, '5d': 1 },
  64: { '4f': 7, '5d': 1 },
  78: { '5d': 9, '6s': 1 },
  79: { '5d': 10, '6s': 1 },
  89: { '5f': 0, '6d': 1 },
  90: { '5f': 0, '6d': 2 },
  91: { '5f': 2, '6d': 1 },
  92: { '5f': 3, '6d': 1 },
  93: { '5f': 4, '6d': 1 },
  96: { '5f': 7, '6d': 1 },
  103: { '6d': 0, '7p': 1 },
}

function byFillingRule(atomicNumber: number): Map<string, Subshell> {
  const filled = new Map<string, Subshell>()
  let left = atomicNumber
  for (const { n, l } of FILLING_ORDER) {
    if (left === 0) break
    const electrons = Math.min(left, capacityOf(l))
    filled.set(subshellName({ n, l }), { n, l, electrons })
    left -= electrons
  }
  return filled
}

function parseName(name: string): { n: number; l: number } {
  return { n: Number(name[0]), l: LETTERS.indexOf(name[1] as OrbitalLetter) }
}

/** The element's ground-state electrons, subshell by subshell, inner first. */
export function configurationOf(atomicNumber: number): Subshell[] {
  if (!Number.isInteger(atomicNumber) || atomicNumber < 1 || atomicNumber > HEAVIEST) {
    throw new RangeError(`No element ${atomicNumber}`)
  }
  const subshells = byFillingRule(atomicNumber)
  for (const [name, electrons] of Object.entries(EXCEPTIONS[atomicNumber] ?? {})) {
    subshells.set(name, { ...parseName(name), electrons })
  }
  return [...subshells.values()].filter(({ electrons }) => electrons > 0).sort((a, b) => a.n - b.n || a.l - b.l)
}

/** Electrons per shell (n = 1, 2, 3 …), the way a shell diagram counts them. */
export function electronsPerShell(atomicNumber: number): number[] {
  const counts: number[] = []
  for (const { n, electrons } of configurationOf(atomicNumber)) counts[n - 1] = (counts[n - 1] ?? 0) + electrons
  return Array.from(counts, (count) => count ?? 0)
}

// Slater's grouping: s and p of a shell share a group; d and f each stand alone.
const SLATER_GROUPS = ['1s', '2sp', '3sp', '3d', '4sp', '4d', '4f', '5sp', '5d', '5f', '6sp', '6d', '7sp']
const groupOf = ({ n, l }: { n: number; l: number }): string => (l <= 1 ? `${n}sp` : subshellName({ n, l }))
const SAME_GROUP_SHIELD = 0.35
const SAME_GROUP_SHIELD_1S = 0.3
const NEXT_SHELL_IN_SHIELD = 0.85
const FULL_SHIELD = 1
// Slater's effective principal numbers; his table stops at n = 6, so n = 7 is a common extension.
const EFFECTIVE_N = [1, 2, 3, 3.7, 4.0, 4.2, 4.3]

/** How strongly the nucleus pulls on an electron in this subshell, after the other electrons screen it (Slater's rules). */
export function effectiveCharge(atomicNumber: number, target: { n: number; l: number }): number {
  const targetGroup = SLATER_GROUPS.indexOf(groupOf(target))
  const shielding = configurationOf(atomicNumber).reduce((sum, subshell) => {
    const group = SLATER_GROUPS.indexOf(groupOf(subshell))
    if (group > targetGroup) return sum
    if (group === targetGroup) {
      const others = subshell.n === target.n && subshell.l === target.l ? subshell.electrons - 1 : subshell.electrons
      return sum + others * (target.n === 1 ? SAME_GROUP_SHIELD_1S : SAME_GROUP_SHIELD)
    }
    if (target.l >= 2) return sum + subshell.electrons * FULL_SHIELD
    const perElectron = subshell.n === target.n - 1 ? NEXT_SHELL_IN_SHIELD : FULL_SHIELD
    return sum + subshell.electrons * perElectron
  }, 0)
  return atomicNumber - shielding
}

export const effectiveN = (n: number): number => EFFECTIVE_N[n - 1]!
