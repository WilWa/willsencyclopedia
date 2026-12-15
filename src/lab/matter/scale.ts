/** Field of view at each zoom step, in metres: each is ten times closer than the last. */
export const ZOOM_STEPS = [
  { field: 1e-3, sees: 'the tip of a pencil on paper' },
  { field: 1e-4, sees: 'graphite smeared across paper fibres' },
  { field: 1e-5, sees: 'one flake of graphite' },
  { field: 1e-6, sees: 'the edge of the flake: thin layers' },
  { field: 1e-7, sees: 'layers stacked like pages (each line here is ten layers)' },
  { field: 1e-8, sees: 'each layer is a row of atoms' },
  { field: 1e-9, sees: 'one layer from above: carbon atoms in hexagons' },
] as const

const UNITS = [
  { metres: 1e-3, name: 'mm' },
  { metres: 1e-6, name: 'µm' },
  { metres: 1e-9, name: 'nm' },
] as const

/** A round length such as "100 µm", for a scale bar. */
export function lengthLabel(metres: number): string {
  const unit = UNITS.find(({ metres: size }) => metres >= size * 0.999) ?? UNITS[UNITS.length - 1]!
  const amount = Number((metres / unit.metres).toPrecision(3))
  return `${amount} ${unit.name}`
}

// Graphite: carbon to carbon within a layer, and layer to layer (measured, room temperature).
export const GRAPHITE_BOND_NM = 0.142
export const GRAPHITE_LAYER_NM = 0.335

export interface Point {
  x: number
  y: number
}

/** Carbon atoms of one graphite layer, seen from above, within a square of the given width (nm) centred on 0. */
export function graphiteLayer(widthNm: number): Point[] {
  const a = GRAPHITE_BOND_NM * Math.sqrt(3)
  const reach = Math.ceil(widthNm / a) + 2
  const half = widthNm / 2
  const atoms: Point[] = []
  for (let i = -reach; i <= reach; i++) {
    for (let j = -reach; j <= reach; j++) {
      const x = a * (i + j / 2)
      const y = a * j * (Math.sqrt(3) / 2)
      for (const atom of [
        { x, y },
        { x, y: y + GRAPHITE_BOND_NM },
      ]) {
        if (Math.abs(atom.x) <= half && Math.abs(atom.y) <= half) atoms.push(atom)
      }
    }
  }
  return atoms
}

/** Carbon-12: what it is made of, and each part's charge in units of the proton's. */
export const CARBON = {
  protons: 6,
  neutrons: 6,
  electrons: 6,
} as const
export const CHARGE = { proton: 1, neutron: 0, electron: -1 } as const
export const PROTON_TO_ELECTRON_MASS = 1836.15

export function netCharge(parts: { protons: number; neutrons: number; electrons: number }): number {
  return parts.protons * CHARGE.proton + parts.neutrons * CHARGE.neutron + parts.electrons * CHARGE.electron
}

// Carbon-12 nucleus: measured charge radius; carbon atom: van der Waals radius.
export const CARBON_NUCLEUS_RADIUS_M = 2.4702e-15
export const CARBON_ATOM_RADIUS_M = 1.7e-10

export function atomToNucleus(): number {
  return CARBON_ATOM_RADIUS_M / CARBON_NUCLEUS_RADIUS_M
}

/** How big the nucleus would be if the atom were blown up to the given width. */
export function nucleusAtWidth(atomWidth: number): number {
  return atomWidth / atomToNucleus()
}

export const SOURCES = [
  'Particle charges, and the proton weighing 1836 electrons: CODATA 2018 recommended values (NIST).',
  'Carbon-12 nucleus: charge radius 2.4702 fm, from muonic-atom measurements (Angeli & Marinova 2013 compilation).',
  'Carbon atom: van der Waals radius 1.70 Å (Bondi 1964, J. Phys. Chem. 68:441).',
  'Graphite: 0.142 nm between neighbouring carbon atoms in a layer, 0.335 nm between layers (neutron and X-ray diffraction).',
] as const
