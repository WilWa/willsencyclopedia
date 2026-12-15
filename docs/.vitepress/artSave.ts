import { readFile, writeFile } from 'node:fs/promises'
import type { IncomingMessage } from 'node:http'
import { resolve } from 'node:path'
import type { UserConfig } from 'vitepress'
import { handleArtRequest, type ArtFiles } from '../../src/draw/artStore'

export const ART_ROUTE = '/__art/'
const ART_FOLDER = resolve(import.meta.dirname, '../../art')
const MAX_BODY_BYTES = 5 * 1024 * 1024
const LOOPBACK = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1'])

// VitePress bundles its own Vite; taking the type from it keeps the two in step.
type Plugin = NonNullable<NonNullable<UserConfig['vite']>['plugins']>[number]

const artFiles: ArtFiles = {
  read: (name) => readFile(resolve(ART_FOLDER, `${name}.json`), 'utf8').catch(() => undefined),
  write: (name, text) => writeFile(resolve(ART_FOLDER, `${name}.json`), text, 'utf8'),
}

async function readBody(request: IncomingMessage): Promise<string | undefined> {
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of request) {
    size += (chunk as Buffer).length
    if (size > MAX_BODY_BYTES) return undefined
    chunks.push(chunk as Buffer)
  }
  return Buffer.concat(chunks).toString('utf8')
}

/** Lets the tracing page save drawings to art/ while the local dev server runs. It is never part of a build. */
export function artSave(): Plugin {
  return {
    name: 'art-save',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(ART_ROUTE, async (request, response) => {
        const body = await readBody(request)
        const result =
          body === undefined
            ? { status: 413, body: 'Too large' }
            : await handleArtRequest(
                {
                  method: request.method ?? 'GET',
                  name: decodeURIComponent((request.url ?? '').replace(/^\//, '')),
                  fromLoopback: LOOPBACK.has(request.socket.remoteAddress ?? ''),
                  origin: request.headers.origin,
                  host: request.headers.host,
                  contentType: request.headers['content-type'],
                  body,
                },
                artFiles,
              )
        response.statusCode = result.status
        response.setHeader('Content-Type', result.status === 200 ? 'application/json' : 'text/plain')
        response.end(result.body)
      })
    },
  }
}
