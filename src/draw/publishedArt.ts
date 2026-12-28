import { NAME } from './artPull.ts'

/** The art file each published scene is built from. Choosing another artist is a one-line, reviewed change here. */
export const PUBLISHED_ART = { zoom: 'zoom.json' } as const

export type PublishedScene = keyof typeof PUBLISHED_ART

export function isPublishedScene(name: string): name is PublishedScene {
  return Object.hasOwn(PUBLISHED_ART, name)
}

/** The environment variable that names another artist's file to preview on the dev server, such as ZOOM_ART. */
export function previewSettingFor(scene: PublishedScene): string {
  return `${scene.toUpperCase()}_ART`
}

/** A scene's own file, or one pulled for an artist: `zoom.json` or `zoom-<artist>.json`, never a path. */
export function isArtFileName(scene: PublishedScene, fileName: string): boolean {
  if (fileName === `${scene}.json`) return true
  const artist =
    fileName.startsWith(`${scene}-`) && fileName.endsWith('.json')
      ? fileName.slice(scene.length + 1, -'.json'.length)
      : ''
  return NAME.test(artist)
}

/**
 * The file to build a scene from. The dev server may preview another artist's file; a build always uses the
 * published one, so nothing but a reviewed change to PUBLISHED_ART changes the site.
 */
export function artFileFor(scene: PublishedScene, isBuild: boolean, preview: string | undefined): string {
  const fileName = !isBuild && preview ? preview : PUBLISHED_ART[scene]
  if (!isArtFileName(scene, fileName))
    throw new Error(`${fileName} is not a ${scene} art file: use ${scene}.json or ${scene}-<artist>.json`)
  return fileName
}
