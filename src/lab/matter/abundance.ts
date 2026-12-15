export interface Source {
  label: string
  citation: string
}

export const UNIVERSE_SOURCE: Source = {
  label: 'the solar system, by weight',
  citation:
    'Lodders, K. (2021). Relative atomic solar system abundances… Space Science Reviews 217:44, Table 3 (present-day, A(E) with hydrogen = 12), turned into weight with IUPAC standard atomic weights (Prohaska et al. 2022).',
}

export const CRUST_SOURCE: Source = {
  label: "Earth's upper continental crust, by weight",
  citation:
    'Rudnick, R. L. & Gao, S. (2014). Composition of the continental crust. Treatise on Geochemistry, 2nd ed., vol. 4, pp. 1–51 (recommended upper crust). Main elements are given there as oxides; oxygen here is what those oxides contain.',
}

export const MOON_SOURCE: Source = {
  label: "the Moon's surface, by weight",
  citation:
    'Heiken, G. H., Vaniman, D. T. & French, B. M. (1991). Lunar Sourcebook, Table 7.16: bulk soil 64501 from the Apollo 16 highlands (Papike et al. 1982). Main elements only, as oxides; oxygen here is what those oxides contain.',
}

export const MARS_SOURCE: Source = {
  label: "Mars's surface, by weight",
  citation:
    'Curiosity rover APXS, Rocknest windblown soil at Gale crater: Achilles et al. (2017) Table 6, as given in Cannon, K. M. et al. (2019) Mars global simulant MGS-1, Icarus 317:470–478, Table 2. Main elements only, as oxides; oxygen here is what those oxides contain.',
}

// log10 of atoms per 10^12 hydrogen atoms; the solar system stands in for the universe, which is made the same way.
// prettier-ignore
const SOLAR_LOG: Record<string, number> = {
  H: 12, He: 10.924, Li: 3.27, Be: 1.31, B: 2.77, C: 8.47, N: 7.85, O: 8.73, F: 4.61, Ne: 8.15,
  Na: 6.27, Mg: 7.52, Al: 6.42, Si: 7.51, P: 5.43, S: 7.15, Cl: 5.23, Ar: 6.5, K: 5.07, Ca: 6.27,
  Sc: 3.04, Ti: 4.9, V: 3.95, Cr: 5.63, Mn: 5.47, Fe: 7.45, Co: 4.86, Ni: 6.2, Cu: 4.24, Zn: 4.61,
  Ga: 3.07, Ge: 3.59, As: 2.29, Se: 3.34, Br: 2.6, Kr: 3.22, Rb: 2.36, Sr: 2.88, Y: 2.15, Zr: 2.55,
  Nb: 1.4, Mo: 1.92, Ru: 1.77, Rh: 1.04, Pd: 1.65, Ag: 1.21, Cd: 1.71, In: 0.76, Sn: 2.07, Sb: 1.06,
  Te: 2.18, I: 1.71, Xe: 2.25, Cs: 1.08, Ba: 2.17, La: 1.17, Ce: 1.58, Pr: 0.75, Nd: 1.45, Sm: 0.94,
  Eu: 0.51, Gd: 1.05, Tb: 0.31, Dy: 1.12, Ho: 0.46, Er: 0.92, Tm: 0.11, Yb: 0.91, Lu: 0.09, Hf: 0.7,
  Ta: -0.16, W: 0.67, Re: 0.23, Os: 1.33, Ir: 1.31, Pt: 1.6, Au: 0.8, Hg: 1.08, Tl: 0.76, Pb: 2.03,
  Bi: 0.66, Th: 0.04, U: -0.54,
}

// Parts per million by weight.
// prettier-ignore
const CRUST_TRACE_PPM: Record<string, number> = {
  Li: 24, Be: 2.1, B: 17, N: 83, F: 557, S: 621, Cl: 370, Sc: 14, V: 97, Cr: 92,
  Co: 17.3, Ni: 47, Cu: 28, Zn: 67, Ga: 17.5, Ge: 1.4, As: 4.8, Se: 0.09, Br: 1.6, Rb: 84,
  Sr: 320, Y: 21, Zr: 193, Nb: 12, Mo: 1.1, Ru: 0.00034, Pd: 0.00052, Ag: 0.053, Cd: 0.09, In: 0.056,
  Sn: 2.1, Sb: 0.4, I: 1.4, Cs: 4.9, Ba: 628, La: 31, Ce: 63, Pr: 7.1, Nd: 27, Sm: 4.7,
  Eu: 1, Gd: 4, Tb: 0.7, Dy: 3.9, Ho: 0.83, Er: 2.3, Tm: 0.3, Yb: 1.96, Lu: 0.31, Hf: 5.3,
  Ta: 0.9, W: 1.9, Re: 0.000198, Os: 0.000031, Ir: 0.000022, Pt: 0.0005, Au: 0.0015, Hg: 0.05, Tl: 0.9, Pb: 17,
  Bi: 0.16, Th: 10.5, U: 2.7,
}

// IUPAC abridged standard atomic weights (Prohaska et al. 2022).
// prettier-ignore
const ATOMIC_MASS: Record<string, number> = {
  H: 1.008, He: 4.0026, Li: 6.94, Be: 9.0122, B: 10.81, C: 12.011, N: 14.007, O: 15.999, F: 18.998, Ne: 20.18, Na: 22.99, Mg: 24.305, Al: 26.982, Si: 28.085, P: 30.974, S: 32.06, Cl: 35.45, Ar: 39.95, K: 39.098, Ca: 40.078, Sc: 44.956, Ti: 47.867, V: 50.942, Cr: 51.996, Mn: 54.938, Fe: 55.845, Co: 58.933, Ni: 58.693, Cu: 63.546, Zn: 65.38, Ga: 69.723, Ge: 72.63, As: 74.922, Se: 78.971, Br: 79.904, Kr: 83.798, Rb: 85.468, Sr: 87.62, Y: 88.906, Zr: 91.224, Nb: 92.906, Mo: 95.95, Ru: 101.07, Rh: 102.91, Pd: 106.42, Ag: 107.87, Cd: 112.41, In: 114.82, Sn: 118.71, Sb: 121.76, Te: 127.6, I: 126.9, Xe: 131.29, Cs: 132.91, Ba: 137.33, La: 138.91, Ce: 140.12, Pr: 140.91, Nd: 144.24, Sm: 150.36, Eu: 151.96, Gd: 157.25, Tb: 158.93, Dy: 162.5, Ho: 164.93, Er: 167.26, Tm: 168.93, Yb: 173.05, Lu: 174.97, Hf: 178.49, Ta: 180.95, W: 183.84, Re: 186.21, Os: 190.23, Ir: 192.22, Pt: 195.08, Au: 196.97, Hg: 200.59, Tl: 204.38, Pb: 207.2, Bi: 208.98, Th: 232.04, Pa: 231.04, U: 238.03,
}

interface Oxide {
  element: string
  atoms: number
  oxygens: number
}

// The oxides geochemists report main elements as; iron is all counted as FeO.
const OXIDES: Record<string, Oxide> = {
  SiO2: { element: 'Si', atoms: 1, oxygens: 2 },
  TiO2: { element: 'Ti', atoms: 1, oxygens: 2 },
  Al2O3: { element: 'Al', atoms: 2, oxygens: 3 },
  Cr2O3: { element: 'Cr', atoms: 2, oxygens: 3 },
  FeO: { element: 'Fe', atoms: 1, oxygens: 1 },
  MnO: { element: 'Mn', atoms: 1, oxygens: 1 },
  MgO: { element: 'Mg', atoms: 1, oxygens: 1 },
  CaO: { element: 'Ca', atoms: 1, oxygens: 1 },
  Na2O: { element: 'Na', atoms: 2, oxygens: 1 },
  K2O: { element: 'K', atoms: 2, oxygens: 1 },
  P2O5: { element: 'P', atoms: 2, oxygens: 5 },
  SO3: { element: 'S', atoms: 1, oxygens: 3 },
}

// Weight percent of each oxide, as printed in each source.
// prettier-ignore
const CRUST_OXIDE_PERCENT = {
  SiO2: 66.6, TiO2: 0.64, Al2O3: 15.4, FeO: 5.04, MnO: 0.1, MgO: 2.48, CaO: 3.59, Na2O: 3.27, K2O: 2.8, P2O5: 0.15,
}
// prettier-ignore
const MOON_OXIDE_PERCENT = {
  SiO2: 45.3, TiO2: 0.37, Al2O3: 27.7, FeO: 4.2, MgO: 4.9, CaO: 17.2, Na2O: 0.44, K2O: 0.1, MnO: 0.056, Cr2O3: 0.09,
}
// prettier-ignore
const MARS_OXIDE_PERCENT = {
  SiO2: 43.0, TiO2: 1.2, Al2O3: 9.4, Cr2O3: 0.5, FeO: 19.2, MnO: 0.4, MgO: 8.7, CaO: 7.3, Na2O: 2.7, K2O: 0.5,
  P2O5: 1.0, SO3: 5.5,
}
const MARS_CHLORINE_PERCENT = 0.7

const PPM_PER_PERCENT = 10_000

function oxidesToPpm(oxidePercent: Record<string, number>): Record<string, number> {
  const ppm: Record<string, number> = { O: 0 }
  for (const [formula, percent] of Object.entries(oxidePercent)) {
    const { element, atoms, oxygens } = OXIDES[formula]!
    const metal = atoms * ATOMIC_MASS[element]!
    const oxygen = oxygens * ATOMIC_MASS.O!
    ppm[element] = (percent * PPM_PER_PERCENT * metal) / (metal + oxygen)
    ppm.O! += (percent * PPM_PER_PERCENT * oxygen) / (metal + oxygen)
  }
  return ppm
}

const PPM: Record<Exclude<Setting, 'universe'>, Record<string, number>> = {
  crust: { ...CRUST_TRACE_PPM, ...oxidesToPpm(CRUST_OXIDE_PERCENT) },
  moon: oxidesToPpm(MOON_OXIDE_PERCENT),
  mars: { ...oxidesToPpm(MARS_OXIDE_PERCENT), Cl: MARS_CHLORINE_PERCENT * PPM_PER_PERCENT },
}

export type Setting = 'universe' | 'crust' | 'moon' | 'mars'

function solarLogByWeight(): Record<string, number> {
  return Object.fromEntries(
    Object.entries(SOLAR_LOG).map(([symbol, atoms]) => [symbol, atoms + Math.log10(ATOMIC_MASS[symbol]!)]),
  )
}

const LOG_AMOUNTS: Record<Setting, Record<string, number>> = {
  universe: solarLogByWeight(),
  ...(Object.fromEntries(
    Object.entries(PPM).map(([setting, ppm]) => [
      setting,
      Object.fromEntries(Object.entries(ppm).map(([symbol, amount]) => [symbol, Math.log10(amount)])),
    ]),
  ) as Record<Exclude<Setting, 'universe'>, Record<string, number>>),
}

/** How many powers of ten each element sits below the most common one; undefined when the source has no figure. */
export function powersBelowTop(setting: Setting, symbol: string): number | undefined {
  const amounts = LOG_AMOUNTS[setting]
  const amount = amounts[symbol]
  if (amount === undefined) return undefined
  return Math.max(...Object.values(amounts)) - amount
}

export function mostCommon(setting: Setting, count: number): string[] {
  return Object.entries(LOG_AMOUNTS[setting])
    .sort(([, a], [, b]) => b - a)
    .slice(0, count)
    .map(([symbol]) => symbol)
}

export function percentByWeight(setting: Exclude<Setting, 'universe'>, symbol: string): number | undefined {
  const ppm = PPM[setting][symbol]
  return ppm === undefined ? undefined : ppm / PPM_PER_PERCENT
}

// Shade levels, darkest first: within 1/100 of the top, then each further 100 times rarer.
const POWERS_PER_LEVEL = 2
export const SHADE_LEVELS = 5

/** 0 is the most common shade; undefined means no figure. */
export function shadeLevel(setting: Setting, symbol: string): number | undefined {
  const below = powersBelowTop(setting, symbol)
  if (below === undefined) return undefined
  return Math.min(SHADE_LEVELS - 1, Math.floor(below / POWERS_PER_LEVEL))
}
