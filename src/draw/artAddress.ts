/** Where the local dev server saves drawings; a build for the house site sets VITE_ART_BASE instead. */
export const LOCAL_ART_BASE = '/__art/'

export function artUrl(base: string | undefined, sceneName: string): string {
  const folder = base?.trim() || LOCAL_ART_BASE
  return `${folder.endsWith('/') ? folder : `${folder}/`}${encodeURIComponent(sceneName)}`
}
