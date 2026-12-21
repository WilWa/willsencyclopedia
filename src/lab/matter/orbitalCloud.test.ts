import { describe, expect, it } from 'vitest'
import { effectiveN } from './electronConfig'
import { atomReach, electronsPerOrbital, fallOff, sampleAtom, sampleOrbital, seededRandom } from './orbitalCloud'

const SAMPLES = 4000
const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length

describe('Issue #63: electron clouds for every element', () => {
  it('sampleOrbital_CarbonTwoS_AverageDistanceMatchesSlater', () => {
    const random = seededRandom(1)
    const subshell = { n: 2, l: 0 }

    const distances = Array.from({ length: SAMPLES }, () => {
      const { x, y, z } = sampleOrbital(6, subshell, 0, random)
      return Math.hypot(x, y, z)
    })

    const expected = (2 * effectiveN(2) + 1) / (2 * fallOff(6, subshell))
    expect(mean(distances)).toBeCloseTo(expected, 1)
  })

  it('sampleOrbital_FirstPOrbital_StretchesAlongItsAxis', () => {
    const random = seededRandom(2)

    const dots = Array.from({ length: SAMPLES }, () => sampleOrbital(6, { n: 2, l: 1 }, 0, random))

    expect(mean(dots.map(({ x }) => Math.abs(x)))).toBeGreaterThan(1.5 * mean(dots.map(({ z }) => Math.abs(z))))
  })

  it.each([
    [{ n: 2, l: 1, electrons: 2 }, [1, 1, 0]],
    [{ n: 2, l: 1, electrons: 4 }, [2, 1, 1]],
    [{ n: 3, l: 2, electrons: 10 }, [2, 2, 2, 2, 2]],
  ])('electronsPerOrbital_%o_SpreadsOutBeforePairing', (subshell, expected) => {
    expect(electronsPerOrbital(subshell)).toEqual(expected)
  })

  it('sampleAtom_Carbon_GivesEveryElectronTheSameNumberOfDots', () => {
    const dots = sampleAtom(6, 10, seededRandom(3))

    expect(dots).toHaveLength(60)
  })

  it('atomReach_Heavier_IsNotSmallerThanHelium', () => {
    expect(atomReach(55)).toBeGreaterThan(atomReach(2))
  })
})
