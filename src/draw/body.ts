import type { Stroke, ViewBox } from './drawing'
import type { ShadedArea, Spot } from './penShading'
import type { BodyArea } from './scene'

const tenth = (value: number) => Math.round(value * 10) / 10
const spotsOf = (stroke: Stroke): Spot[] => stroke.points.map(([x, y]) => [x, y])
const roundedLoop = (loop: Spot[]): Spot[] =>
  loop
    .map(([x, y]): Spot => [tenth(x), tenth(y)])
    .filter(([x, y], index, all) => index === 0 || x !== all[index - 1]![0] || y !== all[index - 1]![1])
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

function partBelow(line: Spot[], loop: Spot[]): Spot[] {
  const height = line.reduce((sum, [, y]) => sum + y, 0) / line.length
  return loop.filter(([, y]) => y >= height)
}

/** A body area and its shading, or nothing when the drawing lacks one of its lines. */
export function shadedArea(area: BodyArea, strokes: Stroke[], [, top, , height]: ViewBox): ShadedArea | undefined {
  const lineAt = (index: number) => spotsOf(strokes[index] ?? { points: [] })
  const lines = ('around' in area ? area.around : [area.below]).map(lineAt)
  const crossing = 'around' in area && area.from !== undefined ? lineAt(area.from) : undefined
  if ([...lines, ...(crossing ? [crossing] : [])].some((line) => line.length === 0)) return undefined
  const line = joined(lines)
  const loop = 'below' in area ? downTo(top + height, line) : crossing ? partBelow(crossing, line) : line
  return { loop: roundedLoop(loop), shading: area.shading }
}

/** What a drawn circle encloses, and its shading. */
export function shadedInside(stroke: Stroke, shading: ShadedArea['shading']): ShadedArea {
  return { loop: spotsOf(stroke), shading }
}
