import { describe, expect, it } from 'vitest'
import type { Point, Stroke } from './drawing'
import { PEN_SIZE, strokeOutline } from './outline'
import { outlinePath } from './path'

const horizontalStroke = (pressure: number) => ({
  points: Array.from({ length: 20 }, (_, index): Point => [index * 5, 0, pressure, index * 16]),
})

const thickness = (pressure: number) => {
  const ys = strokeOutline(horizontalStroke(pressure)).map(([, y = 0]) => y)
  return Math.max(...ys) - Math.min(...ys)
}

describe('Issue #5: pressure to line width', () => {
  it('strokeOutline_HarderPress_IsThicker', () => {
    expect(thickness(0.9)).toBeGreaterThan(thickness(0.2))
  })

  it('outlinePath_NoPoints_IsEmpty', () => {
    expect(outlinePath([])).toBe('')
  })

  it('outlinePath_Points_IsAClosedShape', () => {
    expect(
      outlinePath([
        [0, 0],
        [1, 0],
        [1, 1],
      ]),
    ).toBe('M 0.00 0.00 L 1.00 0.00 1.00 1.00 Z')
  })
})

describe('Issue #21: close-up strokes', () => {
  it('strokeOutline_CloseUpStroke_IsTheFullSizeStrokeScaledDown', () => {
    const closeUp = 0.01
    const fullSize: Stroke = {
      points: Array.from({ length: 50 }, (_, i): Point => [i * 2, Math.sin(i / 5) * 20, 0.5, i * 8]),
    }
    const small: Stroke = { points: fullSize.points.map(([x, y, p, t]): Point => [x * closeUp, y * closeUp, p, t]) }

    const expected = strokeOutline(fullSize).map(([x = 0, y = 0]) => [x * closeUp, y * closeUp])
    const actual = strokeOutline(small, PEN_SIZE * closeUp)

    expect(actual.length).toBe(expected.length)
    actual.forEach(([x = 0, y = 0], i) => {
      expect(x).toBeCloseTo(expected[i]![0]!, 6)
      expect(y).toBeCloseTo(expected[i]![1]!, 6)
    })
  })
})

describe('Issue #24: fewer points', () => {
  it('strokeOutline_ManyTinySteps_OutlinesFewerPointsAndKeepsTheShape', () => {
    const dense: Stroke = {
      points: Array.from({ length: 2000 }, (_, i): Point => [i * 0.05, Math.sin(i / 200) * 10, 0.5, i]),
    }
    const sparse: Stroke = { points: dense.points.filter((_, i) => i % 5 === 0 || i === dense.points.length - 1) }
    const xs = (outline: number[][]) => outline.map(([x = 0]) => x)

    const outline = strokeOutline(dense)

    expect(Math.max(...xs(outline))).toBeCloseTo(Math.max(...xs(strokeOutline(sparse))), 0)
    expect(outline.length).toBeLessThan(2000)
  })
})
