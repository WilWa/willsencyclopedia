import { describe, expect, it } from 'vitest'
import { SHUFFLE_FRAMES, bakeScene } from './bake'
import { emptyDrawing, type Point, type Stroke } from './drawing'
import type { ScenePart } from './scene'
import { applyMoves, filledRows, shuffledStrokes } from './shuffle'

const line = (y: number): Stroke => ({
  points: Array.from({ length: 10 }, (_, i): Point => [-100 + i * 20, y, 0.5, i * 16]),
})
const part = (name: string, extra: Partial<ScenePart> = {}): ScenePart => ({
  name,
  label: name,
  ink: 'ink',
  placementsAt: () => [{ x: 0, y: 0 }],
  ...extra,
})
const VIEW_BOX: [number, number, number, number] = [-150, -150, 300, 300]

describe('Issue #32: outlines made at build time', () => {
  it('bakeScene_ThreeTakes_HasAFramePerTake', () => {
    const drawing = emptyDrawing(['pencil'], 3, VIEW_BOX)
    drawing.parts[0]!.versions.forEach((version, i) => version.strokes.push(line(i)))

    const [pencil] = bakeScene(drawing, [part('pencil', { neverStill: true })], 3, VIEW_BOX)

    expect(pencil!.frames).toHaveLength(3)
    expect(pencil!.strokes[0]!.d).toMatch(/^M /)
  })

  it('bakeScene_OneTake_HasShuffledFrames', () => {
    const drawing = emptyDrawing(['layers'], 3, VIEW_BOX)
    drawing.parts[0]!.versions[0]!.strokes.push(line(-10), line(0), line(10))

    const [layers] = bakeScene(drawing, [part('layers', { neverStill: true })], 3, VIEW_BOX)

    expect(layers!.frames).toHaveLength(SHUFFLE_FRAMES)
  })

  it('bakeScene_Rows_FillsEveryRow', () => {
    const drawing = emptyDrawing(['layers'], 3, VIEW_BOX)
    drawing.parts[0]!.versions[0]!.strokes.push(line(-10), line(0))

    const [layers] = bakeScene(drawing, [part('layers', { rows: [-20, -10, 0, 10, 20] })], 3, VIEW_BOX)

    expect(layers!.frames[0]).toHaveLength(5)
  })

  it('bakeScene_PartNotDrawnYet_HasNoFrames', () => {
    const [missing] = bakeScene(emptyDrawing([], 3, VIEW_BOX), [part('smear')], 3, VIEW_BOX)

    expect(missing).toEqual({ name: 'smear', strokes: [], frames: [] })
  })

  it('bakeScene_ManyRows_OutlinesEachDrawnLineOnce', () => {
    const drawing = emptyDrawing(['layers'], 3, VIEW_BOX)
    drawing.parts[0]!.versions[0]!.strokes.push(line(-10), line(0))

    const [layers] = bakeScene(drawing, [part('layers', { rows: [-20, -10, 0, 10, 20] })], 3, VIEW_BOX)

    expect(layers!.strokes).toHaveLength(2)
  })

  it('bakeScene_ShuffledFrame_MatchesShufflingTheRows', () => {
    const drawn = [line(-10), line(0)]
    const rows = [-20, -10, 0, 10, 20]
    const drawing = emptyDrawing(['layers'], 3, VIEW_BOX)
    drawing.parts[0]!.versions[0]!.strokes.push(...drawn)

    const [layers] = bakeScene(drawing, [part('layers', { rows, neverStill: true })], 3, VIEW_BOX)

    expect(applyMoves(drawn, layers!.frames[3]!)).toEqual(shuffledStrokes(filledRows(drawn, rows), 3))
  })
})

describe('Issue #34: carbon atoms cover the bonds', () => {
  const ring: Stroke = {
    points: Array.from({ length: 24 }, (_, i): Point => [
      Math.cos((i / 24) * Math.PI * 2) * 12,
      Math.sin((i / 24) * Math.PI * 2) * 12,
      0.5,
      i * 16,
    ]),
  }
  const letter = line(0)

  it('bakeScene_CoversBelow_FillsInsideTheBiggestStroke', () => {
    const drawing = emptyDrawing(['carbon'], 3, VIEW_BOX)
    drawing.parts[0]!.versions[0]!.strokes.push(letter, ring)
    drawing.parts[0]!.versions[1]!.strokes.push(ring, letter)

    const [carbon] = bakeScene(drawing, [part('carbon', { coversBelow: true, neverStill: true })], 3, VIEW_BOX)

    expect(carbon!.strokes.map((stroke) => stroke.inside !== undefined)).toEqual([false, true, true, false])
  })

  it('bakeScene_NotCovering_HasNoInsides', () => {
    const drawing = emptyDrawing(['pencil'], 3, VIEW_BOX)
    drawing.parts[0]!.versions[0]!.strokes.push(ring)

    const [pencil] = bakeScene(drawing, [part('pencil')], 3, VIEW_BOX)

    expect(pencil!.strokes[0]!.inside).toBeUndefined()
  })
})
