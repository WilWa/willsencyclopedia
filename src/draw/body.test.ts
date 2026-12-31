import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { ZOOM_PARTS, ZOOM_VERSIONS_PER_PART, ZOOM_VIEW_BOX } from '../lab/matter/zoomScene'
import { bakeScene } from './bake'
import { bodyPath } from './body'
import { emptyDrawing, parseDrawing, type Point, type Stroke, type ViewBox } from './drawing'
import type { ScenePart } from './scene'

const VIEW_BOX: ViewBox = [-50, -50, 100, 100]
const line = (...spots: [number, number][]): Stroke => ({
  points: spots.map(([x, y], index): Point => [x, y, 0.5, index]),
})
const TOP = line([-10, -5], [10, -5])
const BOTTOM = line([-10, 5], [10, 5])
const part = (extra: Partial<ScenePart>): ScenePart => ({
  name: 'thing',
  label: 'thing',
  ink: 'ink',
  placementsAt: () => [{ x: 0, y: 0 }],
  ...extra,
})
const drawnTwice = () => {
  const drawing = emptyDrawing(['thing'], 2, VIEW_BOX)
  drawing.parts[0]!.versions.forEach((version) => version.strokes.push(TOP, BOTTOM))
  return drawing
}

describe('Issue #78: a thing has a body, and only what never stops moving wobbles', () => {
  it('bodyPath_AroundTwoLines_JoinsNearestEnds', () => {
    const path = bodyPath({ around: [0, 1] }, [TOP, BOTTOM], VIEW_BOX)

    expect(path).toBe('M -10.00 -5.00 L 10.00 -5.00 10.00 5.00 -10.00 5.00 Z')
  })

  it('bodyPath_BelowALine_ReachesTheBottomOfTheScene', () => {
    const path = bodyPath({ below: 0 }, [TOP], VIEW_BOX)

    expect(path).toBe('M -10.00 -5.00 L 10.00 -5.00 10.00 50.00 -10.00 50.00 Z')
  })

  it('bodyPath_LineNotDrawn_IsLeftOut', () => {
    expect(bodyPath({ around: [0, 1] }, [TOP], VIEW_BOX)).toBeUndefined()
  })

  it('bakeScene_StillPart_KeepsOneTakeAndOneFrame', () => {
    const [still] = bakeScene(drawnTwice(), [part({})], 2, VIEW_BOX)

    expect(still!.strokes).toHaveLength(2)
    expect(still!.frames).toHaveLength(1)
  })

  it('bakeScene_NeverStillPart_HasAFramePerTake', () => {
    const [restless] = bakeScene(drawnTwice(), [part({ neverStill: true })], 2, VIEW_BOX)

    expect(restless!.frames).toHaveLength(2)
  })

  it('bakeScene_PartWithoutABody_StaysBare', () => {
    const [mark] = bakeScene(drawnTwice(), [part({})], 2, VIEW_BOX)

    expect(mark!.body).toBeUndefined()
    expect(mark!.strokes.some((stroke) => stroke.inside)).toBe(false)
  })

  it('bakeScene_PublishedStepOne_HasEveryBodyItNames', () => {
    const drawing = parseDrawing(readFileSync('art/zoom.json', 'utf8'))!

    const baked = bakeScene(drawing, ZOOM_PARTS, ZOOM_VERSIONS_PER_PART, ZOOM_VIEW_BOX)

    const areas = Object.fromEntries(baked.filter(({ body }) => body).map(({ name, body }) => [name, body!.length]))
    expect(areas).toEqual({ paper: 1, pencil: 1, fibres: 5, flake: 1, edge: 1 })
  })

  it('ZOOM_PARTS_OnlyAtomsAndTheirBonds_NeverStop', () => {
    expect(ZOOM_PARTS.filter(({ neverStill }) => neverStill).map(({ name }) => name)).toEqual([
      'atom',
      'fork',
      'carbon',
    ])
  })
})
