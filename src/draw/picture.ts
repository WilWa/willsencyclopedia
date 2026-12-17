import type { ViewBox } from './drawing'

const PICTURE_PIXELS = 512
const keptPictures = new WeakMap<object, string>()

/**
 * A drawing painted once into a picture, kept for as long as `drawing` is: hundreds of copies of a filled shape are
 * slow to paint, a picture is quick to stamp.
 */
export function pictureOf(drawing: object, box: ViewBox, paint: (context: CanvasRenderingContext2D) => void): string {
  const kept = keptPictures.get(drawing)
  if (kept) return kept
  const canvas = document.createElement('canvas')
  canvas.width = PICTURE_PIXELS
  canvas.height = PICTURE_PIXELS
  const context = canvas.getContext('2d')
  if (!context) return ''
  const [x, y, width, height] = box
  context.setTransform(
    PICTURE_PIXELS / width,
    0,
    0,
    PICTURE_PIXELS / height,
    (-x * PICTURE_PIXELS) / width,
    (-y * PICTURE_PIXELS) / height,
  )
  paint(context)
  const picture = canvas.toDataURL()
  keptPictures.set(drawing, picture)
  return picture
}
