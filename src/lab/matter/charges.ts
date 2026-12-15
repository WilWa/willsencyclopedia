export const ELEMENTARY_CHARGE_C = 1.602176634e-19
export const COULOMB_CONSTANT = 8.9875517923e9
export const GRAVITATIONAL_CONSTANT = 6.6743e-11
export const ELECTRON_MASS_KG = 9.1093837015e-31
export const PROTON_MASS_KG = 1.67262192369e-27

// Positive pushes apart, negative pulls together.
export function electricForce(chargeA: number, chargeB: number, metres: number): number {
  return (COULOMB_CONSTANT * chargeA * chargeB * ELEMENTARY_CHARGE_C ** 2) / metres ** 2
}

export function gravityBetween(massA: number, massB: number, metres: number): number {
  return (GRAVITATIONAL_CONSTANT * massA * massB) / metres ** 2
}

export function electricOverGravityForHydrogen(): number {
  const anyDistance = 1
  return Math.abs(electricForce(+1, -1, anyDistance)) / gravityBetween(PROTON_MASS_KG, ELECTRON_MASS_KG, anyDistance)
}

export function pullGrowthWhenCloser(timesCloser: number): number {
  return Math.abs(electricForce(+1, -1, 1 / timesCloser) / electricForce(+1, -1, 1))
}

export const CHARGE_SOURCES = [
  "Charge, the pull between charges (Coulomb's law) and gravity: CODATA 2018 recommended values (NIST).",
] as const
