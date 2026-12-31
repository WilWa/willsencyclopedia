import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { ZOOM_PARTS, ZOOM_VERSIONS_PER_PART, ZOOM_VIEW_BOX } from '../lab/matter/zoomScene'
import { bakeScene } from './bake'
import { shadedArea } from './body'
import { emptyDrawing, parseDrawing, type Point, type Stroke, type ViewBox } from './drawing'
import type { PenShading } from './penShading'
import type { ScenePart } from './scene'

const VIEW_BOX: ViewBox = [-50, -50, 100, 100]
const line = (...spots: [number, number][]): Stroke => ({
  points: spots.map(([x, y], index): Point => [x, y, 0.5, index]),
})
const TOP = line([-10, -5], [10, -5])
const BOTTOM = line([-10, 5], [10, 5])
const SHADING: PenShading = { shadow: 'right', lightest: 0, darkest: 1, angle: 80 }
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
  it('shadedArea_AroundTwoLines_JoinsNearestEnds', () => {
    const area = shadedArea({ around: [0, 1], shading: SHADING }, [TOP, BOTTOM], VIEW_BOX)

    expect(area).toEqual({
      loop: [
        [-10, -5],
        [10, -5],
        [10, 5],
        [-10, 5],
      ],
      shading: SHADING,
    })
  })

  it('shadedArea_FromACrossingLine_KeepsOnlyWhatIsBelowIt', () => {
    const sides = [line([-10, -5], [-5, 5], [0, 10]), line([0, 10], [5, 5], [10, -5])]
    const crossing = line([-8, 0], [8, 0])

    const area = shadedArea({ around: [0, 1], from: 2, shading: SHADING }, [...sides, crossing], VIEW_BOX)

    expect(area!.loop).toEqual([
      [-5, 5],
      [0, 10],
      [5, 5],
    ])
  })

  it('shadedArea_BelowALine_ReachesTheBottomOfTheScene', () => {
    const area = shadedArea({ below: 0, shading: SHADING }, [TOP], VIEW_BOX)

    expect(area!.loop).toEqual([
      [-10, -5],
      [10, -5],
      [10, 50],
      [-10, 50],
    ])
  })

  it('shadedArea_LineNotDrawn_IsLeftOut', () => {
    expect(shadedArea({ around: [0, 1], shading: SHADING }, [TOP], VIEW_BOX)).toBeUndefined()
    expect(shadedArea({ around: [0], from: 1, shading: SHADING }, [TOP], VIEW_BOX)).toBeUndefined()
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
    expect(mark!.strokes.some((stroke) => stroke.inside || stroke.shaded)).toBe(false)
  })

  it('bakeScene_ShadedInside_ShadesEachTakesBiggestStroke', () => {
    const ring = line([-10, -10], [10, -10], [10, 10], [-10, 10])
    const drawing = emptyDrawing(['thing'], 1, VIEW_BOX)
    drawing.parts[0]!.versions[0]!.strokes.push(TOP, ring)

    const [ball] = bakeScene(drawing, [part({ neverStill: true, body: { inside: SHADING } })], 1, VIEW_BOX)

    expect(ball!.strokes.map(({ shaded }) => shaded?.loop.length)).toEqual([undefined, 4])
  })

  it('bakeScene_LinesShown_LeavesOutTheLinesAfterThem', () => {
    const [tip] = bakeScene(drawnTwice(), [part({ linesShown: 1 })], 2, VIEW_BOX)

    expect(tip!.strokes).toHaveLength(1)
  })

  it('bakeScene_PublishedStepOne_HasEveryBodyItNames', () => {
    const drawing = parseDrawing(readFileSync('art/zoom.json', 'utf8'))!

    const baked = bakeScene(drawing, ZOOM_PARTS, ZOOM_VERSIONS_PER_PART, ZOOM_VIEW_BOX)

    const areas = Object.fromEntries(baked.filter(({ body }) => body).map(({ name, body }) => [name, body!.length]))
    expect(areas).toEqual({ paper: 1, pencil: 2, fibres: 5, flake: 1, edge: 1 })
  })

  it('ZOOM_PARTS_OnlyAtomsAndTheirBonds_NeverStop', () => {
    expect(ZOOM_PARTS.filter(({ neverStill }) => neverStill).map(({ name }) => name)).toEqual([
      'atom',
      'fork',
      'carbon',
    ])
  })
})
