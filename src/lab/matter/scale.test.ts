import { describe, expect, it } from 'vitest'
import {
  CARBON,
  GRAPHITE_BOND_NM,
  ZOOM_STEPS,
  atomToNucleus,
  graphiteLayer,
  lengthLabel,
  netCharge,
  nucleusAtWidth,
} from './scale'

describe('Issue #11: atoms and what is inside them', () => {
  it('ZOOM_STEPS_EachStep_IsTenTimesCloser', () => {
    const ratios = ZOOM_STEPS.slice(1).map((step, index) => ZOOM_STEPS[index]!.field / step.field)

    ratios.forEach((ratio) => expect(ratio).toBeCloseTo(10))
    expect(ZOOM_STEPS[0].field).toBe(1e-3)
    expect(ZOOM_STEPS.at(-1)!.field).toBe(1e-9)
  })

  it.each([
    [1e-3, '1 mm'],
    [1e-4, '100 µm'],
    [1e-6, '1 µm'],
    [1e-8, '10 nm'],
    [1e-9, '1 nm'],
  ])('lengthLabel_%f_Is%s', (metres, expected) => {
    expect(lengthLabel(metres)).toBe(expected)
  })

  it('graphiteLayer_NearestNeighbours_AreOneBondApart', () => {
    const atoms = graphiteLayer(1)
    const centre = atoms.reduce((best, atom) => (Math.hypot(atom.x, atom.y) < Math.hypot(best.x, best.y) ? atom : best))
    const distances = atoms
      .filter((atom) => atom !== centre)
      .map((atom) => Math.hypot(atom.x - centre.x, atom.y - centre.y))
      .sort((a, b) => a - b)

    distances.slice(0, 3).forEach((distance) => expect(distance).toBeCloseTo(GRAPHITE_BOND_NM, 6))
    expect(distances[3]).toBeGreaterThan(GRAPHITE_BOND_NM * 1.5)
  })

  it('graphiteLayer_OneNanometre_HoldsAboutForty', () => {
    const count = graphiteLayer(1).length

    expect(count).toBeGreaterThan(30)
    expect(count).toBeLessThan(50)
  })

  it('netCharge_Carbon_IsZero', () => {
    expect(netCharge(CARBON)).toBe(0)
  })

  it('atomToNucleus_Carbon_IsTensOfThousands', () => {
    const ratio = atomToNucleus()

    expect(ratio).toBeGreaterThan(50_000)
    expect(ratio).toBeLessThan(80_000)
  })

  it('nucleusAtWidth_StadiumOf200Metres_IsAboutThreeMillimetres', () => {
    const millimetres = nucleusAtWidth(200) * 1000

    expect(millimetres).toBeGreaterThan(2.5)
    expect(millimetres).toBeLessThan(3.5)
  })
})
