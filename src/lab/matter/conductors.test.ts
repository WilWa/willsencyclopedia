import { describe, expect, it } from 'vitest'
import { copperConductsBetterBy, driftDirection, wrap } from './conductors'

describe('Issue #17: conductors and insulators', () => {
  it('copperConductsBetterBy_LowestPolyethylene_IsMoreThan1E20', () => {
    expect(copperConductsBetterBy()).toBeGreaterThan(1e20)
  })

  it('driftDirection_PlusOnTheRight_ElectronsMoveRight', () => {
    expect(driftDirection('right')).toBe(1)
    expect(driftDirection('left')).toBe(-1)
  })

  it.each([
    [-5, 100, 95],
    [105, 100, 5],
    [40, 100, 40],
  ])('wrap_%i_StaysInside', (value, length, expected) => {
    expect(wrap(value, length)).toBe(expected)
  })
})
