import { describe, expect, it } from 'vitest'
import { electronAt, type Orbit } from './orbit'

describe('Issue #3: orbit motion', () => {
  const flat: Orbit = { radiusX: 10, radiusY: 5, tilt: 0, secondsPerTurn: 4, phase: 0 }

  it('electronAt_Start_IsAtTheOrbitsFarRight', () => {
    expect(electronAt(flat, 0)).toEqual({ x: 10, y: 0 })
  })

  it('electronAt_QuarterTurn_IsAtTheOrbitsBottom', () => {
    const { x, y } = electronAt(flat, 1)

    expect(x).toBeCloseTo(0)
    expect(y).toBeCloseTo(5)
  })

  it('electronAt_TiltedAQuarterTurn_SwapsTheAxes', () => {
    const { x, y } = electronAt({ ...flat, tilt: Math.PI / 2 }, 0)

    expect(x).toBeCloseTo(0)
    expect(y).toBeCloseTo(10)
  })
})
