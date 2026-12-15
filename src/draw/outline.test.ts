import { describe, expect, it } from 'vitest'
import type { Point } from './drawing'
import { outlinePath, strokeOutline } from './outline'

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
