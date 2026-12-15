import type { Version } from './drawing'

export type Ink = 'ink' | 'accent'

export interface Placement {
  x: number
  y: number
}

/** A drawable thing in a scene, and where each copy of it sits at a given time. */
export interface ScenePart {
  name: string
  label: string
  ink: Ink
  placementsAt(seconds: number): Placement[]
}

/**
 * Where to draw each copy of a take at a given time. A take is traced over the draft at the moment it was drawn,
 * so each copy moves by how far its place has moved since then.
 */
export function copiesAt(part: ScenePart, version: Version, seconds: number): Placement[] {
  const origin = part.placementsAt(version.drawnAt)[0] ?? { x: 0, y: 0 }
  return part.placementsAt(seconds).map(({ x, y }) => ({ x: x - origin.x, y: y - origin.y }))
}
