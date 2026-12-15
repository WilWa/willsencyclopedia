import { describe, expect, it } from 'vitest'
import { copiesAt, type ScenePart } from './scene'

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
