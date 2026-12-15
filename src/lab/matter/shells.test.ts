import { describe, expect, it } from 'vitest'
import { ELEMENTS, element, shellCounts } from './shells'

describe('Issue #7: electrons in shells', () => {
  it.each([
    [1, [1]],
    [2, [2]],
    [3, [2, 1]],
    [10, [2, 8]],
    [11, [2, 8, 1]],
    [14, [2, 8, 4]],
    [18, [2, 8, 8]],
    [20, [2, 8, 8, 2]],
  ])('shellCounts_Element%i_Is%j', (atomicNumber, expected) => {
    expect(shellCounts(atomicNumber)).toEqual(expected)
  })

  it('shellCounts_FirstTwenty_AddUpToTheirAtomicNumber', () => {
    const totals = ELEMENTS.map((_, index) => shellCounts(index + 1).reduce((sum, count) => sum + count, 0))

    expect(totals).toEqual(ELEMENTS.map((_, index) => index + 1))
  })

  it('element_PastCalcium_IsRefused', () => {
    expect(() => element(21)).toThrow(RangeError)
  })

  it('element_Fourteen_IsSilicon', () => {
    expect(element(14).name).toBe('Silicon')
  })
})
