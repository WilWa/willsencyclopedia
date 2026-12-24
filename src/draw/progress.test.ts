import { describe, expect, it } from 'vitest'
import { parseProgress, progressUrl, takesOf } from './progress'

const ONE_ARTIST = JSON.stringify({
  artists: [{ artist: 'sam', savedAt: '2026-12-24T14:00:00Z', parts: [{ name: 'nucleus', takes: 2 }] }],
})

describe('home-server #166: drawing progress per artist', () => {
  it('progressUrl_SceneAddress_AddsProgress', () => {
    expect(progressUrl('/api/art/zoom')).toBe('/api/art/zoom/progress')
  })

  it('parseProgress_GoodBody_ReturnsArtists', () => {
    expect(parseProgress(ONE_ARTIST)).toEqual([
      { artist: 'sam', savedAt: '2026-12-24T14:00:00Z', parts: [{ name: 'nucleus', takes: 2 }] },
    ])
  })

  it('parseProgress_NotJson_IsUndefined', () => {
    expect(parseProgress('<html>Not found</html>')).toBeUndefined()
  })

  it('parseProgress_NegativeTakes_IsUndefined', () => {
    const body = JSON.stringify({
      artists: [{ artist: 'sam', savedAt: '2026-12-24T14:00:00Z', parts: [{ name: 'a', takes: -1 }] }],
    })

    expect(parseProgress(body)).toBeUndefined()
  })

  it('parseProgress_BadSavedAt_IsUndefined', () => {
    const body = JSON.stringify({ artists: [{ artist: 'sam', savedAt: 'soon', parts: [] }] })

    expect(parseProgress(body)).toBeUndefined()
  })

  it('takesOf_PartNotDrawnYet_IsZero', () => {
    const [artist] = parseProgress(ONE_ARTIST) ?? []

    expect(takesOf(artist!, 'electron')).toBe(0)
  })
})
