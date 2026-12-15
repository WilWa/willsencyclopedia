import { describe, expect, it } from 'vitest'
import { BIG_BANG_HELIUM_BY_WEIGHT, STAR_LAYERS, bindingOf, hydrogenPerHelium, tightestBound } from './origins'

describe('Issue #13: where atoms come from', () => {
  it('BIG_BANG_HELIUM_BY_WEIGHT_IsAboutAQuarter', () => {
    expect(BIG_BANG_HELIUM_BY_WEIGHT).toBeGreaterThan(0.23)
    expect(BIG_BANG_HELIUM_BY_WEIGHT).toBeLessThan(0.26)
  })

  it('hydrogenPerHelium_BigBangMix_IsAboutTwelve', () => {
    const perHelium = hydrogenPerHelium()

    expect(perHelium).toBeGreaterThan(11)
    expect(perHelium).toBeLessThan(13)
  })

  it('tightestBound_AllListedNuclei_IsIronOrNickel', () => {
    const tightest = tightestBound()

    expect(['Fe', 'Ni']).toContain(tightest.symbol)
  })

  it('STAR_LAYERS_FromOutsideIn_EachLayerHeldTighter', () => {
    const binding = STAR_LAYERS.map((symbol) => bindingOf(symbol).kevPerParticle)

    binding.slice(1).forEach((value, index) => expect(value).toBeGreaterThan(binding[index]!))
  })

  it('bindingOf_UnknownSymbol_Throws', () => {
    expect(() => bindingOf('Xx')).toThrow()
  })
})
