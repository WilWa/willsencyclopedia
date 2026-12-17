import { describe, expect, it } from 'vitest'
import type { Point, Stroke } from './drawing'
import { filledRows, shuffledStrokes } from './shuffle'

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

describe('Issue #29: repeating drawn lines down the rows', () => {
  const drawnLines = [line(-100, -20, 100, -20), line(-100, -10, 100, -10)]

  it('filledRows_MoreRowsThanLines_FillsEveryRow', () => {
    const rows = [-20, -10, 0, 10, 20]

    expect(filledRows(drawnLines, rows).map((stroke) => middle(stroke)[1])).toEqual(rows)
  })

  it('filledRows_RepeatsTheLinesInOrder', () => {
    const filled = filledRows(drawnLines, [0, 10, 20])

    expect(filled[2]!.points.map(([x]) => x)).toEqual(drawnLines[0]!.points.map(([x]) => x))
  })

  it('filledRows_NoLines_DrawsNothing', () => {
    expect(filledRows([], [0, 10])).toEqual([])
  })
})
