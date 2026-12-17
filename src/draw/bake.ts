import { drawnTakes, fitToParts, type Drawing, type ViewBox } from './drawing'
import { PEN_SIZE, strokePath } from './outline'
import { penScaleOf, type ScenePart } from './scene'
import { middleOfStroke, rowMoves, shuffleMoves, thenMove, unmoved, applyMoves, type Move } from './shuffle'

/** A one-take part wobbles through this many shuffles before they repeat. */
export const SHUFFLE_FRAMES = 8

/** A drawn stroke, outlined, and where its middle was drawn. */
export interface BakedStroke {
  d: string
  x: number
  y: number
}

/**
 * A part ready to show: every drawn stroke outlined once, and each wobble frame as where those strokes go.
 * Moving and turning a whole stroke keeps its outline, so a frame never needs outlining again.
 */
export interface BakedPart {
  name: string
  strokes: BakedStroke[]
  frames: Move[][]
}

/** The drawing outlined ahead of time, so a page only has to show it. */
export function bakeScene(
  drawing: Drawing,
  parts: ScenePart[],
  versionsPerPart: number,
  sceneViewBox: ViewBox,
): BakedPart[] {
  const fitted = fitToParts(
    drawing,
    parts.map((part) => part.name),
    versionsPerPart,
  )
  return parts.map((part, index) => {
    const saved = fitted.parts[index]!
    const pen = PEN_SIZE * penScaleOf(part, sceneViewBox)
    const takes = saved.versions.map((version) => version.strokes).filter((strokes) => strokes.length > 0)
    const strokes = takes.flat()
    const firsts = takes.map((_, take) => takes.slice(0, take).flat().length)
    const placed = (take: number): Move[] => {
      const own = takes[take]!
      const moves = part.rows ? rowMoves(own, part.rows) : unmoved(own)
      return moves.map((move) => ({ ...move, from: move.from + firsts[take]! }))
    }
    const frames =
      drawnTakes(saved) === 1
        ? Array.from({ length: SHUFFLE_FRAMES }, (_, frame) => {
            const rows = placed(0)
            return thenMove(rows, shuffleMoves(applyMoves(strokes, rows), frame))
          })
        : takes.map((_, take) => placed(take))
    return {
      name: part.name,
      strokes: strokes.map((stroke) => ({ d: strokePath(stroke, pen), ...middleOfStroke(stroke) })),
      frames,
    }
  })
}
