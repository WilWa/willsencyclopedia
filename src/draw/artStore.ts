import { parseDrawing, serializeDrawing } from './drawing'

export interface ArtFiles {
  read(name: string): Promise<string | undefined>
  write(name: string, text: string): Promise<void>
}

export interface ArtRequest {
  method: string
  name: string
  fromLoopback: boolean
  origin: string | undefined
  host: string | undefined
  contentType: string | undefined
  body: string
}

export interface ArtResponse {
  status: number
  body: string
}

const ART_NAME = /^[a-z][a-z0-9-]{0,63}$/

export function isArtName(name: string): boolean {
  return ART_NAME.test(name)
}

// A page on another site open in the same browser could otherwise post here and overwrite a drawing.
function isSameSite(request: ArtRequest): boolean {
  return request.origin === undefined || request.origin === `http://${request.host}`
}

/** The local dev server's drawing store: reads and writes art/<name>.json and nothing else. */
export async function handleArtRequest(request: ArtRequest, files: ArtFiles): Promise<ArtResponse> {
  if (!request.fromLoopback || !isSameSite(request)) return { status: 403, body: 'Forbidden' }
  if (!isArtName(request.name)) return { status: 400, body: 'Bad drawing name' }
  if (request.method === 'GET') {
    const text = await files.read(request.name)
    return text === undefined ? { status: 404, body: 'No drawing yet' } : { status: 200, body: text }
  }
  if (request.method !== 'PUT') return { status: 405, body: 'Use GET or PUT' }
  if (!request.contentType?.startsWith('application/json')) return { status: 415, body: 'Send JSON' }
  const drawing = parseDrawing(request.body)
  if (!drawing) return { status: 422, body: 'Not a drawing' }
  await files.write(request.name, serializeDrawing(drawing))
  return { status: 204, body: '' }
}
