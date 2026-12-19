import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import type { UserConfig } from 'vitepress'
import { bakeScene } from '../../src/draw/bake'
import { parseDrawing } from '../../src/draw/drawing'
import { artFileFor } from '../../src/draw/publishedArt'
import { ZOOM_PARTS, ZOOM_VERSIONS_PER_PART, ZOOM_VIEW_BOX } from '../../src/lab/matter/zoomScene'

type Plugin = NonNullable<NonNullable<UserConfig['vite']>['plugins']>[number]

const MODULE = 'virtual:zoom-art'
const RESOLVED = `\0${MODULE}`
const ART_DIR = resolve(import.meta.dirname, '../../art')

/**
 * Outlines the hand-drawn zoom when the site is built, so readers download outlines instead of every pen point.
 * Builds use the published artist's file; `ZOOM_ART=zoom-<artist>.json pnpm dev` previews another.
 */
export function zoomArt(isBuild: boolean): Plugin {
  const artFile = resolve(ART_DIR, artFileFor('zoom', isBuild, process.env.ZOOM_ART))
  return {
    name: 'zoom-art',
    resolveId: (id: string) => (id === MODULE ? RESOLVED : undefined),
    async load(this: { addWatchFile(file: string): void }, id: string) {
      if (id !== RESOLVED) return undefined
      this.addWatchFile(artFile)
      const drawing = parseDrawing(await readFile(artFile, 'utf8'))
      if (!drawing) throw new Error(`${artFile} is not a drawing`)
      const parts = bakeScene(drawing, ZOOM_PARTS, ZOOM_VERSIONS_PER_PART, ZOOM_VIEW_BOX)
      return `export default ${JSON.stringify(parts)}`
    },
  }
}
