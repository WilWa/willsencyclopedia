import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import type { UserConfig } from 'vitepress'
import { bakeScene } from '../../src/draw/bake'
import { parseDrawing } from '../../src/draw/drawing'
import { artFileFor, isPublishedScene, previewSettingFor, type PublishedScene } from '../../src/draw/publishedArt'
import { STEP_SCENES } from '../../src/steps/stepScenes'

type Plugin = NonNullable<NonNullable<UserConfig['vite']>['plugins']>[number]

const MODULE_PREFIX = 'virtual:scene-art/'
const RESOLVED_PREFIX = `\0${MODULE_PREFIX}`
const ART_DIR = resolve(import.meta.dirname, '../../art')

/**
 * Outlines a step's hand-drawn scene when the site is built, so readers download outlines instead of every pen point.
 * Each scene is its own module, so a page carries only its own drawing.
 * Builds use the published artist's file; `ZOOM_ART=zoom-<artist>.json pnpm dev` previews another.
 */
export function sceneArt(isBuild: boolean): Plugin {
  const artPathOf = (scene: PublishedScene) =>
    resolve(ART_DIR, artFileFor(scene, isBuild, process.env[previewSettingFor(scene)]))
  return {
    name: 'scene-art',
    resolveId: (id: string) => (id.startsWith(MODULE_PREFIX) ? `\0${id}` : undefined),
    async load(this: { addWatchFile(file: string): void }, id: string) {
      if (!id.startsWith(RESOLVED_PREFIX)) return undefined
      const name = id.slice(RESOLVED_PREFIX.length)
      if (!isPublishedScene(name)) throw new Error(`${name} has no published art: add it to PUBLISHED_ART`)
      const artPath = artPathOf(name)
      this.addWatchFile(artPath)
      const drawing = parseDrawing(await readFile(artPath, 'utf8'))
      if (!drawing) throw new Error(`${artPath} is not a drawing`)
      const { parts, versionsPerPart, viewBox } = STEP_SCENES[name]
      return `export default ${JSON.stringify(bakeScene(drawing, parts, versionsPerPart, viewBox))}`
    },
  }
}
