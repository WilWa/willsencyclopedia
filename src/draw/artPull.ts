import { parseDrawing } from './drawing.ts'

const NAME = /^[a-z0-9][a-z0-9-]{0,31}$/

export interface PullRequest {
  remotePath: string
  localPath: string
}

/** Names reach a remote shell and a file path, so only plain lowercase names pass. */
export function pullPaths(artDir: string, user: string, artist: string, scene: string): PullRequest {
  const names: [what: string, value: string][] = [
    ['user', user],
    ['artist', artist],
    ['scene', scene],
  ]
  for (const [what, value] of names)
    if (!NAME.test(value)) throw new Error(`The ${what} must be lowercase letters, digits and dashes: ${value}`)
  if (!artDir.startsWith('/') || /[^\w/.-]|\.\./.test(artDir)) throw new Error(`Not a plain absolute folder: ${artDir}`)
  return {
    remotePath: `${artDir.replace(/\/$/, '')}/${user}/${scene}.json`,
    localPath: `art/${scene}-${artist}.json`,
  }
}

export function checkedDrawing(text: string): string {
  if (!parseDrawing(text)) throw new Error('What came back is not a drawing; nothing was written.')
  return text
}
