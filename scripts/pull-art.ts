import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { checkedDrawing, pullPaths } from '../src/draw/artPull.ts'

const USAGE = 'Usage: ART_HOST=<ssh target> ART_DIR=<art folder on the server> pnpm art:pull <user> <artist> [scene]'
const DEFAULT_SCENE = 'zoom'

const [user, artist, scene = DEFAULT_SCENE] = process.argv.slice(2)
const host = process.env.ART_HOST
const artDir = process.env.ART_DIR
if (!user || !artist || !host || !artDir) {
  console.error(USAGE)
  process.exit(1)
}

const { remotePath, localPath } = pullPaths(artDir, user, artist, scene)
const text = execFileSync('ssh', [host, 'sudo', '-n', 'cat', remotePath], { encoding: 'utf8' })
writeFileSync(localPath, checkedDrawing(text))
console.log(`Wrote ${localPath}`)
