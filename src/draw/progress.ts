/** How far each artist has got on one scene, as the house site's art API reports it. */
export interface PartProgress {
  name: string
  takes: number
}

export interface ArtistProgress {
  artist: string
  savedAt: string
  parts: PartProgress[]
}

export function progressUrl(artUrl: string): string {
  return `${artUrl}/progress`
}

function isPartProgress(value: unknown): value is PartProgress {
  const part = value as PartProgress
  return typeof part?.name === 'string' && Number.isInteger(part.takes) && part.takes >= 0
}

function isArtistProgress(value: unknown): value is ArtistProgress {
  const artist = value as ArtistProgress
  return (
    typeof artist?.artist === 'string' &&
    typeof artist.savedAt === 'string' &&
    !Number.isNaN(Date.parse(artist.savedAt)) &&
    Array.isArray(artist.parts) &&
    artist.parts.every(isPartProgress)
  )
}

/** Anything but the expected shape reads as no progress, and the page hides the panel. */
export function parseProgress(text: string): ArtistProgress[] | undefined {
  try {
    const body = JSON.parse(text) as { artists?: unknown }
    return Array.isArray(body?.artists) && body.artists.every(isArtistProgress) ? body.artists : undefined
  } catch {
    return undefined
  }
}

export function takesOf(artist: ArtistProgress, partName: string): number {
  return artist.parts.find((part) => part.name === partName)?.takes ?? 0
}
