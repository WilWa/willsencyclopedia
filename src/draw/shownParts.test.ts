import { describe, expect, it } from 'vitest'
import type { BakedPart } from './bake'
import type { ScenePart } from './scene'
import { shownPartsAt } from './shownParts'

const part = (name: string, extra: Partial<ScenePart> = {}): ScenePart => ({
  name,
  label: name,
  ink: 'ink',
  tracedAt: { x: 0, y: 0 },
  placementsAt: () => [{ x: 0, y: 0 }],
  ...extra,
})
const baked = (name: string, frameCount = 1): BakedPart => ({
  name,
  strokes: [{ d: 'M 0 0', x: 0, y: 0 }],
  frames: Array.from({ length: frameCount }, (_, frame) => [{ from: 0, x: frame, y: 0, turned: false }]),
})

describe('Issue #51: the parts of a step scene at one moment', () => {
  it('shownPartsAt_AccentPart_KeepsItsInk', () => {
    const parts = [part('nucleus'), part('pointer', { ink: 'accent' })]

    const shown = shownPartsAt(parts, [baked('nucleus'), baked('pointer')], 0)

    expect(shown.map(({ ink }) => ink)).toEqual(['ink', 'accent'])
  })

  it('shownPartsAt_UndrawnPart_IsLeftOut', () => {
    const shown = shownPartsAt([part('shell'), part('speck')], [baked('shell'), baked('speck', 0)], 0)

    expect(shown.map(({ name }) => name)).toEqual(['shell'])
  })

  it('shownPartsAt_InvisibleCopies_AreLeftOut', () => {
    const fading = part('pointer', { placementsAt: (seconds) => [{ x: 0, y: 0, opacity: seconds < 1 ? 0 : 1 }] })

    expect(shownPartsAt([fading], [baked('pointer')], 0)).toEqual([])
    expect(shownPartsAt([fading], [baked('pointer')], 1)).toHaveLength(1)
  })

  it('shownPartsAt_LaterMoment_MovesToTheNextWobbleFrame', () => {
    const frameAt = (seconds: number) => shownPartsAt([part('shell')], [baked('shell', 3)], seconds)[0]!.moves[0]!.x

    expect([0, 0.2, 0.35, 0.5].map(frameAt)).toEqual([0, 1, 2, 0])
  })

  it('shownPartsAt_HundredsOfCopies_AsksForOnePicture', () => {
    const copies = (count: number) => () => Array.from({ length: count }, (_, x) => ({ x, y: 0 }))
    const pictureBoxFor = (count: number) =>
      shownPartsAt(
        [part('atom', { placementsAt: copies(count), traceViewBox: [-5, -5, 10, 10] })],
        [baked('atom')],
        0,
      )[0]!.pictureBox

    expect(pictureBoxFor(200)).toEqual([-5, -5, 10, 10])
    expect(pictureBoxFor(6)).toBeUndefined()
  })
})
