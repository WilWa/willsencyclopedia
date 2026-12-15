/** All 118 elements in order of atomic number, with IUPAC names and symbols. */
const TABLE = `H Hydrogen,He Helium,Li Lithium,Be Beryllium,B Boron,C Carbon,N Nitrogen,O Oxygen,F Fluorine,Ne Neon,
Na Sodium,Mg Magnesium,Al Aluminium,Si Silicon,P Phosphorus,S Sulfur,Cl Chlorine,Ar Argon,K Potassium,Ca Calcium,
Sc Scandium,Ti Titanium,V Vanadium,Cr Chromium,Mn Manganese,Fe Iron,Co Cobalt,Ni Nickel,Cu Copper,Zn Zinc,
Ga Gallium,Ge Germanium,As Arsenic,Se Selenium,Br Bromine,Kr Krypton,Rb Rubidium,Sr Strontium,Y Yttrium,Zr Zirconium,
Nb Niobium,Mo Molybdenum,Tc Technetium,Ru Ruthenium,Rh Rhodium,Pd Palladium,Ag Silver,Cd Cadmium,In Indium,Sn Tin,
Sb Antimony,Te Tellurium,I Iodine,Xe Xenon,Cs Caesium,Ba Barium,La Lanthanum,Ce Cerium,Pr Praseodymium,Nd Neodymium,
Pm Promethium,Sm Samarium,Eu Europium,Gd Gadolinium,Tb Terbium,Dy Dysprosium,Ho Holmium,Er Erbium,Tm Thulium,Yb Ytterbium,
Lu Lutetium,Hf Hafnium,Ta Tantalum,W Tungsten,Re Rhenium,Os Osmium,Ir Iridium,Pt Platinum,Au Gold,Hg Mercury,
Tl Thallium,Pb Lead,Bi Bismuth,Po Polonium,At Astatine,Rn Radon,Fr Francium,Ra Radium,Ac Actinium,Th Thorium,
Pa Protactinium,U Uranium,Np Neptunium,Pu Plutonium,Am Americium,Cm Curium,Bk Berkelium,Cf Californium,Es Einsteinium,Fm Fermium,
Md Mendelevium,No Nobelium,Lr Lawrencium,Rf Rutherfordium,Db Dubnium,Sg Seaborgium,Bh Bohrium,Hs Hassium,Mt Meitnerium,Ds Darmstadtium,
Rg Roentgenium,Cn Copernicium,Nh Nihonium,Fl Flerovium,Mc Moscovium,Lv Livermorium,Ts Tennessine,Og Oganesson`

// The last element of each row; each row starts a new outer shell.
const ROW_ENDS = [2, 10, 18, 36, 54, 86, 118]
const COLUMNS = 18
const LONG_ROW_FIRST = 6
const SERIES_LENGTH = 15
const SERIES_START_INDEX = 2
// Discovered by being made, not found: technetium, promethium, astatine, and everything past uranium.
const FIRST_MADE_IN_A_LAB = new Set([43, 61, 85])
const URANIUM = 92

export type Place = { row: number; column: number } | { row: number; seriesIndex: number }

export interface Element {
  atomicNumber: number
  symbol: string
  name: string
  row: number
  place: Place
  firstMadeInALab: boolean
}

function rowOf(atomicNumber: number): number {
  return ROW_ENDS.findIndex((end) => atomicNumber <= end) + 1
}

function placeOf(atomicNumber: number, row: number): Place {
  const rowStart = row === 1 ? 1 : ROW_ENDS[row - 2]! + 1
  const index = atomicNumber - rowStart
  const rowLength = ROW_ENDS[row - 1]! - rowStart + 1
  if (row >= LONG_ROW_FIRST) {
    if (index < SERIES_START_INDEX) return { row, column: index + 1 }
    if (index < SERIES_START_INDEX + SERIES_LENGTH) return { row, seriesIndex: index - SERIES_START_INDEX }
    return { row, column: index - SERIES_LENGTH + SERIES_START_INDEX }
  }
  const fromRight = rowLength - index
  const leftSide = row === 1 ? 1 : SERIES_START_INDEX
  return index < leftSide ? { row, column: index + 1 } : { row, column: COLUMNS - fromRight + 1 }
}

export const ELEMENTS: readonly Element[] = TABLE.split(/,\s*/).map((entry, index) => {
  const [symbol, name] = entry.split(' ') as [string, string]
  const atomicNumber = index + 1
  const row = rowOf(atomicNumber)
  return {
    atomicNumber,
    symbol,
    name,
    row,
    place: placeOf(atomicNumber, row),
    firstMadeInALab: FIRST_MADE_IN_A_LAB.has(atomicNumber) || atomicNumber > URANIUM,
  }
})

export function bySymbol(symbol: string): Element {
  const found = ELEMENTS.find((candidate) => candidate.symbol === symbol)
  if (!found) throw new RangeError(`No element ${symbol}`)
  return found
}

/** Boron, silicon and phosphorus: 3, 4 and 5 outer electrons, side by side. */
export const MARKED = ['B', 'Si', 'P'] as const
