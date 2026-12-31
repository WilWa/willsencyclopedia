import { describe, expect, it } from 'vitest'
import { RHYTHM, boxOf, darknessOf, penStrokes, type PenShading, type PenStroke, type Spot } from './penShading'

const SQUARE: Spot[] = [
  [0, 0],
  [100, 0],
  [100, 100],
  [0, 100],
]
const EVEN: PenShading = { shadow: 'right', lightest: 0.5, darkest: 0.5, angle: 80 }
const inkIn = (strokes: PenStroke[]) =>
  strokes.reduce((sum, { from, to, width }) => sum + Math.hypot(to[0] - from[0], to[1] - from[1]) * width, 0)
const middle = ({ from, to }: PenStroke): Spot => [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2]

describe('Issue #78: things are shaded with pen strokes', () => {
  it('penStrokes_SameArea_DrawsTheSameStrokes', () => {
    const area = { loop: SQUARE, shading: EVEN }

    expect(penStrokes(area)).toEqual(penStrokes(area))
  })

  it('penStrokes_DarkerShading_UsesMoreInk', () => {
    const inkAt = (darkness: number) =>
      inkIn(penStrokes({ loop: SQUARE, shading: { ...EVEN, lightest: darkness, darkest: darkness } }))

    const inks = [0.1, 0.4, 0.7, 1].map(inkAt)

    expect(inks).toEqual([...inks].sort((a, b) => a - b))
    expect(inks[3]).toBeGreaterThan(inks[0]! * 1.5)
  })

  it('penStrokes_ShadowOnTheRight_PutsMoreInkThere', () => {
    const strokes = penStrokes({ loop: SQUARE, shading: { ...EVEN, lightest: 0, darkest: 1 } })
    const isRight = (stroke: PenStroke) => middle(stroke)[0] > 50

    expect(inkIn(strokes.filter(isRight))).toBeGreaterThan(inkIn(strokes.filter((stroke) => !isRight(stroke))))
  })

  it('penStrokes_Ball_LeavesTheLitSideAndTheMiddleBare', () => {
    const strokes = penStrokes({ loop: SQUARE, shading: { ...EVEN, shadow: 'ball', lightest: 0.1, darkest: 1 } })

    const inside = strokes.map(middle).filter((spot) => spot.every((value) => value >= 0 && value <= 100))
    expect(inside.length).toBeGreaterThan(0)
    inside.forEach(([x, y]) => {
      expect(x + y).toBeGreaterThanOrEqual(100)
      expect(Math.hypot(x - 50, y - 50)).toBeGreaterThanOrEqual(25)
    })
  })

  it('penStrokes_FirstLayer_LeansAndCurvesInAWCWRhythm', () => {
    const level: PenShading = { ...EVEN, angle: 0, lightest: 0.4, darkest: 0.4 }
    const kindOf = ({ from, bend, to }: PenStroke) => {
      const leaning = Math.atan2(to[1] - from[1], to[0] - from[0])
      if (Math.abs(bend[1] - (from[1] + to[1]) / 2) > 1) return 'C'
      return leaning > 0 ? '/' : '\\'
    }

    const strokes = penStrokes({ loop: SQUARE, shading: level }).map(kindOf).join('')

    expect(RHYTHM.map((kind) => ({ forward: '/', back: '\\', curved: 'C' })[kind]).join('')).toBe('/\\/\\C/\\/\\')
    expect(strokes).toContain('/\\/\\C/\\/\\')
  })

  it('darknessOf_Underside_FollowsABentShape', () => {
    const bent: Spot[] = [
      [0, 0],
      [50, 40],
      [100, 0],
      [100, 20],
      [50, 60],
      [0, 20],
    ]
    const darknessAt = darknessOf({ loop: bent, shading: { ...EVEN, shadow: 'underside', lightest: 0, darkest: 1 } })

    expect(darknessAt(50, 41)).toBeLessThan(0.2)
    expect(darknessAt(50, 59)).toBeGreaterThan(0.8)
    expect(darknessAt(25, 39)).toBeGreaterThan(0.8)
  })

  it('boxOf_Loop_IsItsBounds', () => {
    expect(
      boxOf([
        [-5, 2],
        [10, -3],
        [4, 8],
      ]),
    ).toEqual([-5, -3, 15, 11])
  })
})
