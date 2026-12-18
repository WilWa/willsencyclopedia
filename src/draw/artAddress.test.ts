import { describe, expect, it } from 'vitest'
import { LOCAL_ART_BASE, artUrl } from './artAddress'

describe('Issue #36: save address', () => {
  it('artUrl_NoBase_UsesLocalDevServer', () => {
    expect(artUrl(undefined, 'zoom')).toBe(`${LOCAL_ART_BASE}zoom`)
  })

  it('artUrl_BlankBase_UsesLocalDevServer', () => {
    expect(artUrl('  ', 'zoom')).toBe(`${LOCAL_ART_BASE}zoom`)
  })

  it('artUrl_HouseBaseWithoutSlash_AddsOne', () => {
    expect(artUrl('/api/art', 'zoom')).toBe('/api/art/zoom')
  })

  it('artUrl_SceneNameWithSlash_IsEncoded', () => {
    expect(artUrl('/api/art/', '../zoom')).toBe('/api/art/..%2Fzoom')
  })
})
