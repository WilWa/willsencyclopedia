import type { BakedPart, BakedStroke } from './bake'
import type { ViewBox } from './drawing'
import { copiesAt, type Ink, type Placement, type ScenePart } from './scene'
import type { Move } from './shuffle'

export const BOIL_EVERY_SECONDS = 0.15
// Hundreds of copies of a filled shape are slow to paint; a picture of it is quick to stamp.
const MANY_COPIES = 50
// Published parts are traced in place, so when a take was drawn doesn't move its copies.
const ANY_TAKE = { drawnAt: 0, strokes: [] }

/** A part as it looks at one moment: its strokes, where this wobble frame puts them, and every visible copy. */
export interface ShownPart {
  name: string
  ink: Ink
  strokes: BakedStroke[]
  moves: Move[]
  body: string[]
  hasBody: boolean
  copies: Placement[]
  /** Set when there are so many copies that the part should be painted once, in this box, and stamped. */
  pictureBox?: ViewBox
}

/** The parts to draw at a given time, bottom to top; undrawn and invisible ones are left out. */
export function shownPartsAt(parts: ScenePart[], art: BakedPart[], seconds: number): ShownPart[] {
  const wobble = Math.floor(seconds / BOIL_EVERY_SECONDS)
  return parts.flatMap((part, index) => {
    const baked = art[index]
    if (!baked || baked.frames.length === 0) return []
    const copies = copiesAt(part, ANY_TAKE, seconds).filter((copy) => (copy.opacity ?? 1) > 0)
    if (copies.length === 0) return []
    return [
      {
        name: part.name,
        ink: part.ink,
        strokes: baked.strokes,
        moves: baked.frames[wobble % baked.frames.length]!,
        body: baked.body ?? [],
        hasBody: part.body !== undefined,
        copies,
        pictureBox: copies.length > MANY_COPIES ? part.traceViewBox : undefined,
      },
    ]
  })
}
