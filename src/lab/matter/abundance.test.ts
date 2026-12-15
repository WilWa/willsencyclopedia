import { describe, expect, it } from 'vitest'
import { mostCommon, percentByWeight, powersBelowTop, shadeLevel } from './abundance'
import { ELEMENTS } from './elements'

describe('Issue #9: how common each element is', () => {
  it('mostCommon_Universe_IsHydrogenThenHelium', () => {
    expect(mostCommon('universe', 2)).toEqual(['H', 'He'])
  })

  it('powersBelowTop_UniverseHeliumByWeight_IsAboutAThirdOfHydrogen', () => {
    const below = powersBelowTop('universe', 'He')!

    expect(10 ** -below).toBeGreaterThan(0.3)
    expect(10 ** -below).toBeLessThan(0.36)
  })

  it('mostCommon_Crust_IsOxygenThenSilicon', () => {
    expect(mostCommon('crust', 2)).toEqual(['O', 'Si'])
  })

  it.each([
    ['moon', ['O', 'Si', 'Al']],
    ['mars', ['O', 'Si', 'Fe']],
  ] as const)('mostCommon_%s_Is%j', (setting, expected) => {
    expect(mostCommon(setting, 3)).toEqual(expected)
  })

  it.each([
    ['crust', 'O', 47, 48],
    ['crust', 'Si', 31, 31.5],
    ['crust', 'Al', 8, 8.3],
    ['moon', 'Al', 14.5, 14.8],
    ['mars', 'Fe', 14.8, 15],
    ['mars', 'Cl', 0.69, 0.71],
  ] as const)('percentByWeight_%s%s_IsBetween%dAnd%d', (setting, symbol, low, high) => {
    const percent = percentByWeight(setting, symbol)!

    expect(percent).toBeGreaterThan(low)
    expect(percent).toBeLessThan(high)
  })

  it('powersBelowTop_EverySymbol_IsARealElement', () => {
    const symbols = new Set(ELEMENTS.map((element) => element.symbol))
    const known = ELEMENTS.filter(({ symbol }) => powersBelowTop('universe', symbol) !== undefined)

    expect(known.every(({ symbol }) => symbols.has(symbol))).toBe(true)
    expect(known).toHaveLength(83)
  })

  it.each([
    ['universe', 'Tc'],
    ['universe', 'Og'],
    ['crust', 'Ne'],
    ['moon', 'U'],
    ['mars', 'Ni'],
  ] as const)('shadeLevel_%sWithoutAFigureFor%s_IsUndefined', (setting, symbol) => {
    expect(shadeLevel(setting, symbol)).toBeUndefined()
  })

  it.each([
    ['universe', 'H', 0],
    ['universe', 'He', 0],
    ['universe', 'Si', 1],
    ['universe', 'U', 4],
    ['crust', 'Si', 0],
    ['crust', 'Au', 4],
  ] as const)('shadeLevel_%s%s_Is%i', (setting, symbol, level) => {
    expect(shadeLevel(setting, symbol)).toBe(level)
  })
})
