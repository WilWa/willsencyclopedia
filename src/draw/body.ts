import type { Stroke, ViewBox } from './drawing'
import { outlinePath } from './outline'
import type { BodyArea } from './scene'

type Spot = [number, number]

const spotsOf = (stroke: Stroke): Spot[] => stroke.points.map(([x, y]) => [x, y])
const distance = ([ax, ay]: Spot, [bx, by]: Spot) => Math.hypot(ax - bx, ay - by)

/** The lines joined end to end, each one followed from whichever end is nearer. */
function joined(lines: Spot[][]): Spot[] {
  return lines.reduce((loop, line) => {
    const end = loop.at(-1)
    const startsNearer = !end || distance(end, line[0]!) <= distance(end, line.at(-1)!)
    return [...loop, ...(startsNearer ? line : [...line].reverse())]
  }, [])
}

function downTo(bottom: number, line: Spot[]): Spot[] {
  return [...line, [line.at(-1)![0], bottom], [line[0]![0], bottom]]
}

/** The outline of a body area, or nothing when the drawing lacks one of its lines. */
export function bodyPath(area: BodyArea, strokes: Stroke[], [, top, , height]: ViewBox): string | undefined {
  const wanted = 'around' in area ? area.around : [area.below]
  const lines = wanted
    .map((index) => strokes[index])
    .filter((stroke) => stroke !== undefined && stroke.points.length > 0)
  if (lines.length < wanted.length) return undefined
  const line = joined((lines as Stroke[]).map(spotsOf))
  return outlinePath('around' in area ? line : downTo(top + height, line))
}
