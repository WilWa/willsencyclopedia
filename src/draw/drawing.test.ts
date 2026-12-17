import { describe, expect, it } from 'vitest'
import {
  drawnTakes,
  emptyDrawing,
  fitToParts,
  parseDrawing,
  serializeDrawing,
  versionIndexAt,
  type Drawing,
  type Part,
} from './drawing'

describe('Issue #5: drawing file', () => {
  const sample: Drawing = {
    format: 1,
    viewBox: [-240, -180, 480, 360],
    parts: [
      {
        name: 'nucleus',
        versions: [
          {
            drawnAt: 0.5,
            strokes: [
              {
                points: [
                  [1.5, -2.3, 0.42, 0],
                  [3, 4.1, 0.61, 16],
                ],
              },
            ],
          },
        ],
      },
    ],
  }

  it('serializeDrawing_ThenParse_GivesTheSameDrawing', () => {
    const text = serializeDrawing(sample)

    expect(parseDrawing(text)).toEqual(sample)
  })

  it('serializeDrawing_Points_EachSitOnOneLine', () => {
    const text = serializeDrawing(sample)

    expect(text).toContain('[1.5, -2.3, 0.42, 0]')
  })

  it('parseDrawing_NotJson_IsRefused', () => {
    expect(parseDrawing('{nope')).toBeUndefined()
  })

  it('parseDrawing_PointWithText_IsRefused', () => {
    const text = JSON.stringify({
      ...sample,
      parts: [{ name: 'x', versions: [{ drawnAt: 0, strokes: [{ points: [[1, 2, 'a', 0]] }] }] }],
    })

    expect(parseDrawing(text)).toBeUndefined()
  })

  it('parseDrawing_UnknownFormat_IsRefused', () => {
    expect(parseDrawing(JSON.stringify({ ...sample, format: 2 }))).toBeUndefined()
  })

  it('emptyDrawing_TwoPartsThreeTakes_HasEmptyTakesForEachPart', () => {
    const drawing = emptyDrawing(['a', 'b'], 3, [0, 0, 10, 10])

    expect(drawing.parts.map((part) => part.versions.length)).toEqual([3, 3])
    expect(drawing.parts.every((part) => part.versions.every((version) => version.strokes.length === 0))).toBe(true)
  })
})

describe('Issue #5: wobble from several takes', () => {
  const stroke = { points: [[0, 0, 0.5, 0]] as [number, number, number, number][] }
  const part: Part = {
    name: 'nucleus',
    versions: [
      { drawnAt: 0, strokes: [stroke] },
      { drawnAt: 0, strokes: [] },
      { drawnAt: 0, strokes: [stroke] },
    ],
  }

  it('versionIndexAt_Start_IsTheFirstDrawnTake', () => {
    expect(versionIndexAt(part, 0, 0.15)).toBe(0)
  })

  it('versionIndexAt_NextStep_SkipsTheEmptyTake', () => {
    expect(versionIndexAt(part, 0.16, 0.15)).toBe(2)
  })

  it('versionIndexAt_PastTheLastTake_WrapsAround', () => {
    expect(versionIndexAt(part, 0.31, 0.15)).toBe(0)
  })

  it('versionIndexAt_NothingDrawn_IsUndefined', () => {
    expect(versionIndexAt({ name: 'x', versions: [{ drawnAt: 0, strokes: [] }] }, 1, 0.15)).toBeUndefined()
  })
})

describe('Issue #22: parts by name', () => {
  const stroke = { points: [[0, 0, 0.5, 0] as [number, number, number, number]] }
  const withNet = (): Drawing => {
    const drawing = emptyDrawing(['layers', 'net'], 3, [0, 0, 10, 10])
    drawing.parts[1]!.versions[0]!.strokes.push(stroke)
    return drawing
  }

  it('fitToParts_RenamedPart_AddsItEmptyInTheScenesOrder', () => {
    const fitted = fitToParts(withNet(), ['layers', 'fork'], 3)

    expect(fitted.parts.slice(0, 2).map((part) => part.name)).toEqual(['layers', 'fork'])
    expect(drawnTakes(fitted.parts[1]!)).toBe(0)
  })

  it('fitToParts_PartNoLongerInTheScene_KeepsItsStrokes', () => {
    const fitted = fitToParts(withNet(), ['layers', 'fork'], 3)

    expect(fitted.parts[2]?.name).toBe('net')
    expect(fitted.parts[2]?.versions[0]?.strokes).toEqual([stroke])
  })
})
