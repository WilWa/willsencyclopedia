export type Point = [x: number, y: number, pressure: number, ms: number]

export interface Stroke {
  points: Point[]
}

/** One hand-drawn take of a part. Several takes of the same part, cycled, give the hand-drawn wobble. */
export interface Version {
  drawnAt: number
  strokes: Stroke[]
}

export interface Part {
  name: string
  versions: Version[]
}

export type ViewBox = [x: number, y: number, width: number, height: number]

export interface Drawing {
  format: 1
  viewBox: ViewBox
  parts: Part[]
}

export const DRAWING_FORMAT = 1

export function emptyDrawing(partNames: string[], versionsPerPart: number, viewBox: ViewBox): Drawing {
  return {
    format: DRAWING_FORMAT,
    viewBox,
    parts: partNames.map((name) => ({
      name,
      versions: Array.from({ length: versionsPerPart }, () => ({ drawnAt: 0, strokes: [] })),
    })),
  }
}

/**
 * The drawing with one part per scene part, in the scene's order. A part the scene no longer has is kept after them,
 * so a renamed part never loses what was drawn for it.
 */
export function fitToParts(drawing: Drawing, partNames: string[], versionsPerPart: number): Drawing {
  const blank = emptyDrawing(partNames, versionsPerPart, drawing.viewBox)
  const fitted = blank.parts.map((empty) => drawing.parts.find((part) => part.name === empty.name) ?? empty)
  const kept = drawing.parts.filter((part) => !partNames.includes(part.name))
  return { ...drawing, parts: [...fitted, ...kept] }
}

/** How many takes of a part have strokes. */
export const drawnTakes = (part: Part): number => part.versions.filter((version) => version.strokes.length > 0).length

/** The take to show at a given time: cycles through the takes that have strokes, changing every `everySeconds`. */
export function versionIndexAt(part: Part, seconds: number, everySeconds: number): number | undefined {
  const drawn = part.versions.flatMap((version, index) => (version.strokes.length > 0 ? [index] : []))
  if (drawn.length === 0) return undefined
  return drawn[Math.floor(seconds / everySeconds) % drawn.length]
}

const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)

function isPoint(value: unknown): value is Point {
  return Array.isArray(value) && value.length === 4 && value.every(isNumber)
}

function isStroke(value: unknown): value is Stroke {
  return (
    typeof value === 'object' &&
    value !== null &&
    Array.isArray((value as Stroke).points) &&
    (value as Stroke).points.every(isPoint)
  )
}

function isVersion(value: unknown): value is Version {
  const version = value as Version
  return (
    typeof value === 'object' &&
    value !== null &&
    isNumber(version.drawnAt) &&
    Array.isArray(version.strokes) &&
    version.strokes.every(isStroke)
  )
}

function isPart(value: unknown): value is Part {
  const part = value as Part
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof part.name === 'string' &&
    Array.isArray(part.versions) &&
    part.versions.every(isVersion)
  )
}

export function isDrawing(value: unknown): value is Drawing {
  const drawing = value as Drawing
  return (
    typeof value === 'object' &&
    value !== null &&
    drawing.format === DRAWING_FORMAT &&
    Array.isArray(drawing.viewBox) &&
    drawing.viewBox.length === 4 &&
    drawing.viewBox.every(isNumber) &&
    Array.isArray(drawing.parts) &&
    drawing.parts.every(isPart)
  )
}

export function parseDrawing(text: string): Drawing | undefined {
  try {
    const value: unknown = JSON.parse(text)
    return isDrawing(value) ? value : undefined
  } catch {
    return undefined
  }
}

/** Readable JSON with one point per line, so a changed stroke shows as a small diff. */
export function serializeDrawing(drawing: Drawing): string {
  return (
    JSON.stringify(drawing, null, 2).replace(
      /\[\s+(-?[\d.e+-]+),\s+(-?[\d.e+-]+),\s+(-?[\d.e+-]+),\s+(-?[\d.e+-]+)\s+\]/g,
      '[$1, $2, $3, $4]',
    ) + '\n'
  )
}
