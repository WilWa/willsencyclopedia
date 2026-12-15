import { describe, expect, it } from 'vitest'
import { ELEMENTS, bySymbol } from './elements'

describe('Issue #9: the periodic table', () => {
  it('ELEMENTS_All_Are118WithUniqueSymbols', () => {
    const symbols = new Set(ELEMENTS.map((element) => element.symbol))

    expect(ELEMENTS).toHaveLength(118)
    expect(symbols.size).toBe(118)
  })

  it('ELEMENTS_RowLengths_Are2_8_8_18_18_32_32', () => {
    const lengths = [1, 2, 3, 4, 5, 6, 7].map((row) => ELEMENTS.filter((element) => element.row === row).length)

    expect(lengths).toEqual([2, 8, 8, 18, 18, 32, 32])
  })

  it.each([
    ['H', 1, 1],
    ['He', 1, 18],
    ['B', 2, 13],
    ['Si', 3, 14],
    ['P', 3, 15],
    ['Fe', 4, 8],
    ['Hf', 6, 4],
    ['Rn', 6, 18],
    ['Og', 7, 18],
  ])('place_%s_IsRow%iColumn%i', (symbol, row, column) => {
    expect(bySymbol(symbol).place).toEqual({ row, column })
  })

  it.each([
    ['La', 6, 0],
    ['Lu', 6, 14],
    ['Ac', 7, 0],
    ['Lr', 7, 14],
  ])('place_%s_IsInTheSeriesBelowRow%iAt%i', (symbol, row, seriesIndex) => {
    expect(bySymbol(symbol).place).toEqual({ row, seriesIndex })
  })

  it('ELEMENTS_NoTwoShareAPlace', () => {
    const places = new Set(ELEMENTS.map((element) => JSON.stringify(element.place)))

    expect(places.size).toBe(118)
  })

  it.each([
    ['Tc', true],
    ['Pm', true],
    ['At', true],
    ['U', false],
    ['Np', true],
    ['Si', false],
  ])('firstMadeInALab_%s_Is%s', (symbol, expected) => {
    expect(bySymbol(symbol).firstMadeInALab).toBe(expected)
  })
})
