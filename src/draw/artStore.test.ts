import { describe, expect, it } from 'vitest'
import { emptyDrawing, serializeDrawing } from './drawing'
import { handleArtRequest, isArtName, type ArtFiles, type ArtRequest } from './artStore'

function memoryFiles(start: Record<string, string> = {}): ArtFiles & { saved: Record<string, string> } {
  const saved = { ...start }
  return {
    saved,
    read: async (name) => saved[name],
    write: async (name, text) => {
      saved[name] = text
    },
  }
}

const drawingText = serializeDrawing(emptyDrawing(['nucleus'], 1, [0, 0, 10, 10]))
const put = (overrides: Partial<ArtRequest> = {}): ArtRequest => ({
  method: 'PUT',
  name: 'atom',
  fromLoopback: true,
  origin: 'http://localhost:5180',
  host: 'localhost:5180',
  contentType: 'application/json',
  body: drawingText,
  ...overrides,
})

describe('Issue #5: saving drawings from the tracing page', () => {
  it('isArtName_PathOrCapitals_AreRefused', () => {
    expect(['../x', 'a/b', 'Atom', '', 'a.json', '-a'].some(isArtName)).toBe(false)
  })

  it('handleArtRequest_GoodDrawing_IsWritten', async () => {
    const files = memoryFiles()

    const response = await handleArtRequest(put(), files)

    expect(response.status).toBe(204)
    expect(files.saved.atom).toBe(drawingText)
  })

  it('handleArtRequest_NameOutsideArt_IsRefused', async () => {
    const files = memoryFiles()

    const response = await handleArtRequest(put({ name: '../package' }), files)

    expect(response.status).toBe(400)
    expect(files.saved).toEqual({})
  })

  it('handleArtRequest_FromAnotherSite_IsRefused', async () => {
    const response = await handleArtRequest(put({ origin: 'https://example.com' }), memoryFiles())

    expect(response.status).toBe(403)
  })

  it('handleArtRequest_FromAnotherMachine_IsRefused', async () => {
    const response = await handleArtRequest(put({ fromLoopback: false }), memoryFiles())

    expect(response.status).toBe(403)
  })

  it('handleArtRequest_PlainText_IsRefused', async () => {
    const response = await handleArtRequest(put({ contentType: 'text/plain' }), memoryFiles())

    expect(response.status).toBe(415)
  })

  it('handleArtRequest_NotADrawing_IsRefused', async () => {
    const response = await handleArtRequest(put({ body: '{"hello":1}' }), memoryFiles())

    expect(response.status).toBe(422)
  })

  it('handleArtRequest_GetMissing_IsNotFound', async () => {
    const response = await handleArtRequest(put({ method: 'GET', body: '' }), memoryFiles())

    expect(response.status).toBe(404)
  })

  it('handleArtRequest_GetSaved_ReturnsTheDrawing', async () => {
    const response = await handleArtRequest(put({ method: 'GET', body: '' }), memoryFiles({ atom: drawingText }))

    expect(response).toEqual({ status: 200, body: drawingText })
  })
})
