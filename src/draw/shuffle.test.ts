import { describe, expect, it } from 'vitest'
import type { Point, Stroke } from './drawing'
import { shuffledStrokes } from './shuffle'

const line = (fromX: number, fromY: number, toX: number, toY: number): Stroke => ({
  points: Array.from({ length: 5 }, (_, i): Point => [
    fromX + ((toX - fromX) * i) / 4,
    fromY + ((toY - fromY) * i) / 4,
    0.5,
    i,
  ]),
})
const middle = ({ points }: Stroke) => {
  const first = points[0]!
  const last = points[points.length - 1]!
  return [Math.round((first[0] + last[0]) / 2), Math.round((first[1] + last[1]) / 2)]
}
const rows = [line(-100, -20, 100, -18), line(-100, 0, 100, 3), line(-100, 20, 100, 21), line(-100, 40, 100, 38)]

describe('Issue #22: shuffled strokes', () => {
  it('shuffledStrokes_LayerLines_KeepEveryRowFilled', () => {
    const shuffled = shuffledStrokes(rows, 3)

    expect(shuffled.map(middle)).toEqual(rows.map(middle))
  })

  it('shuffledStrokes_SameFrame_ShufflesTheSameWay', () => {
    expect(shuffledStrokes(rows, 7)).toEqual(shuffledStrokes(rows, 7))
  })

  it('shuffledStrokes_SeveralFrames_MovesSomeLines', () => {
    const changed = [1, 2, 3, 4, 5].some((frame) =>
      shuffledStrokes(rows, frame).some((stroke, i) => JSON.stringify(stroke) !== JSON.stringify(rows[i])),
    )

    expect(changed).toBe(true)
  })

  it('shuffledStrokes_DifferentDirections_OnlySwapWithTheirOwn', () => {
    const mixed = [line(-100, 0, 100, 0), line(0, -100, 0, 100), line(-100, 50, 100, 50)]

    const upright = shuffledStrokes(mixed, 2)[1]!

    expect(Math.abs(upright.points[0]![0] - upright.points[4]![0])).toBeLessThan(1)
  })
})
