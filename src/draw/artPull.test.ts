import { describe, expect, it } from 'vitest'
import { checkedDrawing, pullPaths } from './artPull'
import { emptyDrawing, serializeDrawing } from './drawing'

describe('Issue #36: pulling an artist’s strokes into the repo', () => {
  it('pullPaths_PlainNames_ReadTheUsersSceneAndWriteTheArtistsFile', () => {
    expect(pullPaths('/srv/art/', 'sam', 'sam', 'zoom')).toEqual({
      remotePath: '/srv/art/sam/zoom.json',
      localPath: 'art/zoom-sam.json',
    })
  })

  it('pullPaths_UserWithShellCharacters_Throws', () => {
    expect(() => pullPaths('/srv/art', 'sam;rm', 'sam', 'zoom')).toThrow()
  })

  it('pullPaths_ArtistWithPathParts_Throws', () => {
    expect(() => pullPaths('/srv/art', 'sam', '../zoom', 'zoom')).toThrow()
  })

  it('pullPaths_EmptyArtist_ThrowsSoTheMainArtIsNeverOverwritten', () => {
    expect(() => pullPaths('/srv/art', 'sam', '', 'zoom')).toThrow()
  })

  it('pullPaths_FolderThatClimbs_Throws', () => {
    expect(() => pullPaths('/srv/../etc', 'sam', 'sam', 'zoom')).toThrow()
  })

  it('checkedDrawing_NotADrawing_Throws', () => {
    expect(() => checkedDrawing('{"hello":1}')).toThrow()
  })

  it('checkedDrawing_ADrawing_ComesBackUnchanged', () => {
    const text = serializeDrawing(emptyDrawing(['paper'], 3, [0, 0, 100, 100]))
    expect(checkedDrawing(text)).toBe(text)
  })
})
