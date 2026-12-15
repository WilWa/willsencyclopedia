import { describe, expect, it } from 'vitest'
import { NEIGHBOURS, atomsPerLooseElectron, neighbourCount, outerCountInCrystal, siliconAtomsPerCm3 } from './silicon'

describe('Issue #17: silicon', () => {
  it('siliconAtomsPerCm3_FromLatticeSpacing_IsAbout5E22', () => {
    const atoms = siliconAtomsPerCm3()

    expect(atoms).toBeGreaterThan(4.9e22)
    expect(atoms).toBeLessThan(5.1e22)
  })

  it('atomsPerLooseElectron_RoomTemperature_IsAboutFiveTrillion', () => {
    const atoms = atomsPerLooseElectron()

    expect(atoms).toBeGreaterThan(4.5e12)
    expect(atoms).toBeLessThan(5.5e12)
  })

  it('outerCountInCrystal_FourOwnPlusFourShared_IsEight', () => {
    expect(outerCountInCrystal()).toBe(8)
  })

  it('neighbourCount_InsideTheCrystal_IsFour', () => {
    expect(neighbourCount(5, 3, 2, 1)).toBe(NEIGHBOURS)
  })
})
