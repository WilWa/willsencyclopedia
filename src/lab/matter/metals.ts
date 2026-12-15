export const SODIUM_NEIGHBOUR_NM = 0.3716

export interface Core {
  readonly column: number
  readonly row: number
}

export function sodiumCores(columns: number, rows: number): Core[] {
  return Array.from({ length: rows }, (_, row) =>
    Array.from({ length: columns }, (_, column) => ({ column, row })),
  ).flat()
}

export function looseElectronCount(cores: readonly Core[]): number {
  const outerElectronsPerSodium = 1
  return cores.length * outerElectronsPerSodium
}

// Smooth, never-repeating-looking drift across the whole crystal, as fractions of its width and height.
export function wander(electron: number, seconds: number): { x: number; y: number } {
  const phase = electron * 2.399
  const x = 0.5 + 0.3 * Math.sin(seconds * 0.31 + phase) + 0.2 * Math.sin(seconds * 0.53 + phase * 1.7)
  const y = 0.5 + 0.3 * Math.cos(seconds * 0.27 + phase * 1.3) + 0.2 * Math.sin(seconds * 0.47 + phase * 0.6)
  return { x, y }
}

export const METAL_SOURCES = [
  'Sodium metal, 0.3716 nm between neighbouring atoms (body-centred cube, edge 0.4291 nm): CRC Handbook of Chemistry and Physics.',
] as const
