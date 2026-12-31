import type { ViewBox, Version } from './drawing'
import type { PenShading } from './penShading'

export type Ink = 'ink' | 'accent'

export interface Placement {
  x: number
  y: number
  scale?: number
  opacity?: number
}

/**
 * What a still part's lines enclose, and its shading: the loop some of them make, joined in order, or all that lies
 * below one. A loop can start at a line that crosses it.
 */
export type BodyArea = ({ around: number[]; from?: number } | { below: number }) & { shading: PenShading }

/** A drawable thing in a scene, and where each copy of it sits at a given time. */
export interface ScenePart {
  name: string
  label: string
  ink: Ink
  placementsAt(seconds: number): Placement[]
  /** Where the part is traced, when not where its first copy was at the time. */
  tracedAt?: Placement
  /** A close-up to trace in, for a part too small to trace in the whole scene. */
  traceViewBox?: ViewBox
  /** Heights of rows to fill with the drawn lines, repeating them when there are more rows than lines. */
  rows?: number[]
  /** Hides what is drawn under it inside its biggest stroke, such as a drawn circle over lines. */
  coversBelow?: boolean
  /** Never at rest at the size shown, such as an atom. Only these parts wobble. */
  neverStill?: boolean
  /** The shading that sets a thing apart from a mark: inside each take's biggest stroke, or areas between its lines. */
  body?: { inside: PenShading } | BodyArea[]
  /** How many of the drawn lines to show, when shading replaces the ones after them. */
  linesShown?: number
}

/**
 * Where to draw each copy of a take at a given time. A take is traced over the draft at the moment it was drawn,
 * so each copy moves by how far its place has moved since then.
 */
export function copiesAt(part: ScenePart, version: Version, seconds: number): Placement[] {
  const origin = part.tracedAt ?? part.placementsAt(version.drawnAt)[0] ?? { x: 0, y: 0 }
  return part.placementsAt(seconds).map((placement) => ({
    ...placement,
    x: placement.x - origin.x,
    y: placement.y - origin.y,
  }))
}

/** How much thinner the pen draws in a close-up, so a traced line keeps its weight in the scene. */
export function penScaleOf(part: ScenePart, sceneViewBox: ViewBox): number {
  return part.traceViewBox ? part.traceViewBox[2] / sceneViewBox[2] : 1
}
