import { onBeforeUnmount, onMounted, shallowReactive } from 'vue'
import type { ShadedArea } from '../draw/penShading'
import { shadingPictureOf } from '../draw/shadingPicture'
import { INK_STYLE } from '../lab/inkStyle'

const nextTurn = () => new Promise((resolve) => setTimeout(resolve))

/** The areas' shading as pictures. They come in one by one once the page is showing, so it never waits for them. */
export function usePenShading(areas: ShadedArea[]): Map<ShadedArea, string> {
  const pictures = shallowReactive(new Map<ShadedArea, string>())
  let isShowing = true
  onMounted(async () => {
    for (const area of areas) {
      await nextTurn()
      if (!isShowing) return
      pictures.set(area, await shadingPictureOf(area, INK_STYLE.ink))
    }
  })
  onBeforeUnmount(() => {
    isShowing = false
  })
  return pictures
}
