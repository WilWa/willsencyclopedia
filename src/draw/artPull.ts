import { parseDrawing } from './drawing.ts'

export const NAME = /^[a-z0-9][a-z0-9-]{0,31}$/

export interface PullRequest {
  remoteCommand: string[]
  localPath: string
}

/** Names reach a remote shell and a file path, so only plain lowercase names pass. */
export function pullRequest(user: string, artist: string, scene: string): PullRequest {
  const names: [what: string, value: string][] = [
    ['user', user],
    ['artist', artist],
    ['scene', scene],
  ]
  for (const [what, value] of names)
    if (!NAME.test(value)) throw new Error(`The ${what} must be lowercase letters, digits and dashes: ${value}`)
  return {
    remoteCommand: ['sudo', '-n', 'export-drawing', user, scene],
    localPath: `art/${scene}-${artist}.json`,
  }
}

export function checkedDrawing(text: string): string {
  if (!parseDrawing(text)) throw new Error('What came back is not a drawing; nothing was written.')
  return text
}
