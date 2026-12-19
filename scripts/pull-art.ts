import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { checkedDrawing, pullRequest } from '../src/draw/artPull.ts'

const USAGE = 'Usage: ART_HOST=<ssh target> pnpm art:pull <user> <artist> [scene]'
const DEFAULT_SCENE = 'zoom'

const [user, artist, scene = DEFAULT_SCENE] = process.argv.slice(2)
const host = process.env.ART_HOST
if (!user || !artist || !host) {
  console.error(USAGE)
  process.exit(1)
}

const { remoteCommand, localPath } = pullRequest(user, artist, scene)
const text = execFileSync('ssh', [host, ...remoteCommand], { encoding: 'utf8' })
writeFileSync(localPath, checkedDrawing(text))
console.log(`Wrote ${localPath}. Preview it with ZOOM_ART=${localPath.slice('art/'.length)} pnpm dev.`)
console.log('The artist name becomes public if this version is published: use a label, not a real name.')
