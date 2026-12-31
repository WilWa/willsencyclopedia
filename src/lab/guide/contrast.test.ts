import { describe, expect, it } from 'vitest'
import { ACCENTS, INK_STYLE } from '../inkStyle'
import { contrastOf } from './contrast'

const READABLE_TEXT = 4.5

describe('Issue #5: the style guide colours stay readable', () => {
  it('contrastOf_BlackOnWhite_IsTheHighestRatio', () => {
    expect(contrastOf('#000000', '#ffffff')).toBeCloseTo(21)
  })

  it('contrastOf_SwappedColours_IsTheSame', () => {
    expect(contrastOf(INK_STYLE.ink, INK_STYLE.paper)).toBe(contrastOf(INK_STYLE.paper, INK_STYLE.ink))
  })

  it('contrastOf_InkOnPaper_IsReadable', () => {
    expect(contrastOf(INK_STYLE.ink, INK_STYLE.paper)).toBeGreaterThanOrEqual(READABLE_TEXT)
  })
})

describe('Issue #47: every accent the reader can pick stays readable', () => {
  it.each(Object.entries(ACCENTS))('contrastOf_%sOnPaper_IsReadable', (_name, colour) => {
    expect(contrastOf(colour, INK_STYLE.paper)).toBeGreaterThanOrEqual(READABLE_TEXT)
  })
})
