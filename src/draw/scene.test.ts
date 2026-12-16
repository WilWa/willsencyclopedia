import { describe, expect, it } from 'vitest'
import type { ViewBox } from './drawing'
import { copiesAt, penScaleOf, type ScenePart } from './scene'

describe('Issue #5: moving traced parts', () => {
  const twoDots: ScenePart = {
    name: 'dot',
    label: 'Dot',
    ink: 'accent',
    placementsAt: (seconds) => [
      { x: seconds * 10, y: 0 },
      { x: 0, y: seconds * 10 },
    ],
  }

  it('copiesAt_WhenItWasDrawn_TheFirstCopyStaysPut', () => {
    expect(copiesAt(twoDots, { drawnAt: 1, strokes: [] }, 1)[0]).toEqual({ x: 0, y: 0 })
  })

  it('copiesAt_Later_EachCopyMovesFromWhereTheTakeWasDrawn', () => {
    expect(copiesAt(twoDots, { drawnAt: 1, strokes: [] }, 2)).toEqual([
      { x: 10, y: 0 },
      { x: -10, y: 20 },
    ])
  })
})

describe('Issue #19: parts traced on their own', () => {
  const sceneBox: ViewBox = [-150, -150, 300, 300]
  const dotEverywhere: ScenePart = {
    name: 'dot',
    label: 'Dot',
    ink: 'ink',
    tracedAt: { x: 0, y: 0 },
    traceViewBox: [-15, -15, 30, 30],
    placementsAt: () => [
      { x: 40, y: 10, scale: 2, opacity: 0.5 },
      { x: -20, y: 5, scale: 2, opacity: 0.5 },
    ],
  }

  it('copiesAt_TracedAtTheOrigin_EachCopySitsOnItsSpot', () => {
    expect(copiesAt(dotEverywhere, { drawnAt: 3, strokes: [] }, 0)).toEqual([
      { x: 40, y: 10, scale: 2, opacity: 0.5 },
      { x: -20, y: 5, scale: 2, opacity: 0.5 },
    ])
  })

  it('penScaleOf_CloseUp_IsItsShareOfTheScene', () => {
    expect(penScaleOf(dotEverywhere, sceneBox)).toBe(0.1)
  })

  it('penScaleOf_NoCloseUp_IsOne', () => {
    expect(penScaleOf({ ...dotEverywhere, traceViewBox: undefined }, sceneBox)).toBe(1)
  })
})
