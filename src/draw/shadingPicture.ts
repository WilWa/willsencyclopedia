import type { ViewBox } from './drawing'
import { outlinePath } from './path'
import { boxOf, penStrokes, type ShadedArea } from './penShading'

const PIXELS_PER_UNIT = 4.5
const FEWEST_PIXELS = 512
const MOST_PIXELS = 1400
const WIDTH_STEP = 0.05

const pictures = new WeakMap<ShadedArea, Promise<string>>()

/** Strokes of about the same width go in one go, and the edge is trimmed once at the end: both are far quicker. */
function paint(context: CanvasRenderingContext2D, area: ShadedArea, ink: string): void {
  const pathOfWidth = new Map<number, Path2D>()
  penStrokes(area).forEach(({ from, bend, to, width }) => {
    const rounded = Math.round(width / WIDTH_STEP) * WIDTH_STEP
    const path = pathOfWidth.get(rounded) ?? new Path2D()
    pathOfWidth.set(rounded, path)
    path.moveTo(...from)
    path.quadraticCurveTo(...bend, ...to)
  })
  context.strokeStyle = ink
  context.lineCap = 'round'
  pathOfWidth.forEach((path, width) => {
    context.lineWidth = width
    context.stroke(path)
  })
  context.globalCompositeOperation = 'destination-in'
  context.fill(new Path2D(outlinePath(area.loop)))
}

function dataUrlOf(canvas: HTMLCanvasElement): Promise<string> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (!blob) return resolve('')
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = () => resolve('')
      reader.readAsDataURL(blob)
    })
  })
}

async function paintPicture(area: ShadedArea, ink: string): Promise<string> {
  const [x, y, width, height]: ViewBox = boxOf(area.loop)
  const longSide = Math.max(width, height)
  const scale = Math.min(MOST_PIXELS, Math.max(FEWEST_PIXELS, longSide * PIXELS_PER_UNIT)) / longSide
  const canvas = document.createElement('canvas')
  canvas.width = Math.ceil(width * scale)
  canvas.height = Math.ceil(height * scale)
  const context = canvas.getContext('2d')
  if (!context) return ''
  context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0)
  context.translate(-x, -y)
  paint(context, area, ink)
  return dataUrlOf(canvas)
}

/** An area's pen strokes, painted once and kept: thousands of strokes are slow to draw, a picture is quick to stamp. */
export function shadingPictureOf(area: ShadedArea, ink: string): Promise<string> {
  const kept = pictures.get(area)
  if (kept) return kept
  const picture = paintPicture(area, ink)
  pictures.set(area, picture)
  return picture
}
