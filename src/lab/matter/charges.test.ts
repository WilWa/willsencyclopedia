import { describe, expect, it } from 'vitest'
import { electricForce, electricOverGravityForHydrogen, pullGrowthWhenCloser } from './charges'

describe('Issue #13: opposites attract', () => {
  it('electricForce_OppositeCharges_PullsTogether', () => {
    expect(electricForce(+1, -1, 1e-10)).toBeLessThan(0)
  })

  it('electricForce_LikeCharges_PushesApart', () => {
    expect(electricForce(-1, -1, 1e-10)).toBeGreaterThan(0)
  })

  it('pullGrowthWhenCloser_HalfTheDistance_IsFourTimes', () => {
    expect(pullGrowthWhenCloser(2)).toBeCloseTo(4)
  })

  it('electricOverGravityForHydrogen_ProtonAndElectron_IsAbout2Point3E39', () => {
    const ratio = electricOverGravityForHydrogen()

    expect(ratio).toBeGreaterThan(2.2e39)
    expect(ratio).toBeLessThan(2.3e39)
  })
})
