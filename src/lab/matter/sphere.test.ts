import { describe, expect, it } from 'vitest'
import { fillOrder, hazePoints, project, spreadOnSphere, type Vector } from './sphere'

const angleBetween = (a: Vector, b: Vector) => (Math.acos(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) * 180) / Math.PI
const closestPair = (points: Vector[]) =>
  Math.min(...points.flatMap((a, i) => points.slice(i + 1).map((b) => angleBetween(a, b))))

describe('Issue #7: electrons spread over a round shell', () => {
  it.each([1, 2, 3, 4, 5, 6, 7, 8])('spreadOnSphere_%i_GivesThatManyPointsOnTheSphere', (count) => {
    const points = spreadOnSphere(count)

    expect(points).toHaveLength(count)
    points.forEach((point) => expect(Math.hypot(...point)).toBeCloseTo(1))
  })

  it('spreadOnSphere_Two_AreOpposite', () => {
    const [a, b] = spreadOnSphere(2) as [Vector, Vector]

    expect(angleBetween(a, b)).toBeCloseTo(180)
  })

  it('spreadOnSphere_Four_AreThePyramidCorners', () => {
    const points = spreadOnSphere(4)

    points.forEach((a, i) => points.slice(i + 1).forEach((b) => expect(angleBetween(a, b)).toBeCloseTo(109.47, 1)))
  })

  it.each([
    [3, 119],
    [5, 89],
    [6, 89],
    [7, 71],
    [8, 72],
  ])('spreadOnSphere_%i_KeepsEveryPairAtLeast%iDegreesApart', (count, degrees) => {
    expect(closestPair(spreadOnSphere(count))).toBeGreaterThan(degrees)
  })

  it('spreadOnSphere_Nine_IsRefused', () => {
    expect(() => spreadOnSphere(9)).toThrow(RangeError)
  })

  it('fillOrder_ThirtyTwoPlaces_SpreadsEveryElectronApart', () => {
    const order = fillOrder(32)

    const closest = Math.min(
      ...order.flatMap((a, i) => order.slice(i + 1).map((b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]))),
    )
    expect(order).toHaveLength(32)
    expect(closest).toBeGreaterThan(0.3)
  })

  it('fillOrder_EightPlaces_UsesEachPlaceOnce', () => {
    const order = fillOrder(8)

    expect(order).toHaveLength(8)
    expect(new Set(order).size).toBe(8)
  })

  it('fillOrder_FirstFourOfEight_AreSpreadOut', () => {
    expect(closestPair(fillOrder(8).slice(0, 4))).toBeGreaterThan(70)
  })

  it('fillOrder_InnerShell_IsTheTwoPoles', () => {
    expect(fillOrder(2)).toEqual(spreadOnSphere(2))
  })
})

describe('Issue #7: drawing a turning sphere', () => {
  it('project_FrontPointNoTurn_IsCentredAndInFront', () => {
    const { x, y, depth } = project([0, 0, 1], 10, 0, 0)

    expect(x).toBeCloseTo(0)
    expect(y).toBeCloseTo(0)
    expect(depth).toBeCloseTo(1)
  })

  it('project_QuarterTurn_MovesTheFrontPointToTheRight', () => {
    const { x, depth } = project([0, 0, 1], 10, Math.PI / 2, 0)

    expect(x).toBeCloseTo(10)
    expect(depth).toBeCloseTo(0)
  })

  it('project_Top_IsDrawnAbove', () => {
    expect(project([0, 1, 0], 10, 0, 0).y).toBeCloseTo(-10)
  })
})

describe('Issue #7: stippled shell clouds', () => {
  it('hazePoints_SameSeed_GivesTheSameStipple', () => {
    expect(hazePoints(50, 0.1, 3)).toEqual(hazePoints(50, 0.1, 3))
  })

  it('hazePoints_Any_LieOnTheSphereWithinTheSpread', () => {
    const points = hazePoints(200, 0.1, 1)

    expect(points).toHaveLength(200)
    points.forEach(({ direction, distance }) => {
      expect(Math.hypot(...direction)).toBeCloseTo(1)
      expect(distance).toBeGreaterThanOrEqual(0.9)
      expect(distance).toBeLessThanOrEqual(1.1)
    })
  })
})
