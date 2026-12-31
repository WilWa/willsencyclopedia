import { describe, expect, it } from 'vitest'
import { isArtName } from '../draw/artStore'
import { emptyDrawing, fitToParts, parseDrawing, serializeDrawing } from '../draw/drawing'
import { RHYTHM } from '../draw/penShading'
import { STROKES_NAME, STROKES_PARTS, STROKES_TAKES, STROKES_VIEW_BOX, strokeGuides } from './strokesScene'

const numbersIn = (d: string) => d.match(/-?[\d.]+/g)!.map(Number)

describe('Issue #80: a sheet for drawing the pen strokes', () => {
  it('strokeGuides_OneGroup_FollowsTheShadingsRhythm', () => {
    const kinds = strokeGuides.map((d) => {
      const [startX, , bendX, , endX] = numbersIn(d) as [number, number, number, number, number, number]
      if (startX === endX) return bendX === startX ? 'straight' : 'curved'
      return startX < endX ? 'forward' : 'back'
    })

    expect(kinds).toEqual(RHYTHM)
  })

  it('strokeGuides_EveryStroke_FitsOnTheSheet', () => {
    const [left, top, width, height] = STROKES_VIEW_BOX

    strokeGuides.map(numbersIn).forEach((values) =>
      values.forEach((value, index) => {
        const [start, size] = index % 2 === 0 ? [left, width] : [top, height]
        expect(value).toBeGreaterThan(start)
        expect(value).toBeLessThan(start + size)
      }),
    )
  })

  it('strokesSheet_SavedAndLoaded_KeepsFiveTakesAndTheirPressure', () => {
    const names = STROKES_PARTS.map(({ name }) => name)
    const sheet = emptyDrawing(names, STROKES_TAKES, STROKES_VIEW_BOX)
    sheet.parts[0]!.versions[4]!.strokes.push({
      points: [
        [0, 0, 0.2, 0],
        [5, 50, 0.9, 40],
      ],
    })

    const loaded = fitToParts(parseDrawing(serializeDrawing(sheet))!, names, STROKES_TAKES)

    expect(isArtName(STROKES_NAME)).toBe(true)
    expect(loaded.parts[0]!.versions).toHaveLength(5)
    expect(loaded.parts[0]!.versions[4]!.strokes[0]!.points.map(([, , pressure]) => pressure)).toEqual([0.2, 0.9])
  })
})
