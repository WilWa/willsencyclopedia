import { describe, expect, it } from 'vitest'
import { configurationOf, effectiveCharge, electronsPerShell, subshellName } from './electronConfig'

const written = (atomicNumber: number) =>
  configurationOf(atomicNumber)
    .map((subshell) => `${subshellName(subshell)}${subshell.electrons}`)
    .join(' ')

describe('Issue #63: electron clouds for every element', () => {
  it('configurationOf_EveryElement_HoldsAsManyElectronsAsProtons', () => {
    const wrong = Array.from({ length: 118 }, (_, i) => i + 1).filter(
      (z) => configurationOf(z).reduce((sum, { electrons }) => sum + electrons, 0) !== z,
    )

    expect(wrong).toEqual([])
  })

  it.each([
    [1, '1s1'],
    [6, '1s2 2s2 2p2'],
    [26, '1s2 2s2 2p6 3s2 3p6 3d6 4s2'],
    [24, '1s2 2s2 2p6 3s2 3p6 3d5 4s1'],
    [29, '1s2 2s2 2p6 3s2 3p6 3d10 4s1'],
    [46, '1s2 2s2 2p6 3s2 3p6 3d10 4s2 4p6 4d10'],
  ])('configurationOf_Element%i_Is%s', (atomicNumber, expected) => {
    expect(written(atomicNumber)).toBe(expected)
  })

  it.each([
    [79, [2, 8, 18, 32, 18, 1]],
    [14, [2, 8, 4]],
    [92, [2, 8, 18, 32, 21, 9, 2]],
    [118, [2, 8, 18, 32, 32, 18, 8]],
  ])('electronsPerShell_Element%i_Is%j', (atomicNumber, expected) => {
    expect(electronsPerShell(atomicNumber)).toEqual(expected)
  })

  it.each([
    [6, 2, 1, 3.25],
    [11, 3, 0, 2.2],
    [30, 4, 0, 4.35],
    [30, 3, 2, 8.85],
  ])('effectiveCharge_Element%i_Subshell%i_%i_MatchesSlatersTextbookValue', (atomicNumber, n, l, expected) => {
    expect(effectiveCharge(atomicNumber, { n, l })).toBeCloseTo(expected, 5)
  })

  it.each([0, 119, 2.5])('configurationOf_NotAnElement_Throws', (atomicNumber) => {
    expect(() => configurationOf(atomicNumber)).toThrow(RangeError)
  })
})
