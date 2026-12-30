import { describe, expect, it } from 'vitest'
import { INK_STYLE } from '../inkStyle'
import { contrastOf } from './contrast'

const READABLE_TEXT = 4.5

describe('Issue #5: the style guide colours stay readable', () => {
  it('contrastOf_BlackOnWhite_IsTheHighestRatio', () => {
    expect(contrastOf('#000000', '#ffffff')).toBeCloseTo(21)
  })

  it('contrastOf_SwappedColours_IsTheSame', () => {
    expect(contrastOf(INK_STYLE.ink, INK_STYLE.paper)).toBe(contrastOf(INK_STYLE.paper, INK_STYLE.ink))
  })

  it.each(['ink', 'accent'] as const)('contrastOf_%sOnPaper_IsReadable', (name) => {
    expect(contrastOf(INK_STYLE[name], INK_STYLE.paper)).toBeGreaterThanOrEqual(READABLE_TEXT)
  })
})
