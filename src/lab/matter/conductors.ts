export const COPPER_OHM_M = 1.7241e-8
export const POLYETHYLENE_LOWEST_OHM_M = 1e13

export function copperConductsBetterBy(): number {
  return POLYETHYLENE_LOWEST_OHM_M / COPPER_OHM_M
}

// Electrons carry minus, so a push from − to + moves them toward the + end.
export function driftDirection(plusEnd: 'left' | 'right'): 1 | -1 {
  return plusEnd === 'right' ? 1 : -1
}

export function wrap(value: number, length: number): number {
  return ((value % length) + length) % length
}

export const CONDUCTOR_SOURCES = [
  'Copper, 1.7241 × 10⁻⁸ Ω·m at 20 °C: the International Annealed Copper Standard.',
  'Polyethylene, 10¹³ to 10¹⁶ Ω·m (10¹⁵ to 10¹⁸ Ω·cm): manufacturers\' data, e.g. Professional Plastics, "Electrical Properties of Plastics". The lowest value is used, so the ratio is a floor.',
] as const
