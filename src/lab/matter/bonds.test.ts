import { describe, expect, it } from 'vitest'
import {
  CHLORINE,
  CHLORINE_BOND_NM,
  FULL_OUTER_SHELL,
  SALT_SPACING_NM,
  SODIUM,
  outerCountWithOneSharedPair,
  saltGrid,
  tradeOneElectron,
} from './bonds'
import { SODIUM_NEIGHBOUR_NM } from './metals'

describe('Issue #15: atoms join up', () => {
  it('outerCountWithOneSharedPair_Chlorine_FillsTheOuterShell', () => {
    expect(outerCountWithOneSharedPair(CHLORINE)).toBe(FULL_OUTER_SHELL)
  })

  it('tradeOneElectron_SodiumToChlorine_BothEndFullAndCharged', () => {
    const { giver, taker } = tradeOneElectron(SODIUM, CHLORINE)

    expect(giver).toEqual({ shells: [2, 8], charge: 1 })
    expect(taker).toEqual({ shells: [2, 8, 8], charge: -1 })
  })

  it('saltGrid_EveryNeighbour_IsOpposite', () => {
    const grid = saltGrid(4, 3)
    const at = (column: number, row: number) => grid.find((ion) => ion.column === column && ion.row === row)

    grid.forEach((ion) => {
      const right = at(ion.column + 1, ion.row)
      const below = at(ion.column, ion.row + 1)
      if (right) expect(right.charge).toBe(-ion.charge)
      if (below) expect(below.charge).toBe(-ion.charge)
    })
  })

  it('saltGrid_EvenCount_AddsToZero', () => {
    const total = saltGrid(4, 3).reduce((sum, ion) => sum + ion.charge, 0)

    expect(total).toBe(0)
  })

  it('spacings_BondSaltMetal_GrowInThatOrder', () => {
    expect(CHLORINE_BOND_NM).toBeLessThan(SALT_SPACING_NM)
    expect(SALT_SPACING_NM).toBeLessThan(SODIUM_NEIGHBOUR_NM)
  })
})
