/** A real photo shown beside a part's guide, with the credit its licence asks for. */
export interface ReferencePhoto {
  url: string
  caption: string
  author: string
  licence: string
  source: string
}

const FREE_LICENCES = ['Public domain', 'CC0', 'CC BY', 'CC BY-SA']

export function isPublishable(photo: ReferencePhoto): boolean {
  const licence = photo.licence.trim()
  return (
    photo.author.trim() !== '' &&
    photo.source.startsWith('https://commons.wikimedia.org/') &&
    FREE_LICENCES.some((free) => licence === free || licence.startsWith(`${free} `)) &&
    !/\bNC\b|\bND\b/.test(licence)
  )
}

export function creditOf(photo: ReferencePhoto): string {
  return `${photo.caption}. ${photo.author}, ${photo.licence}, via Wikimedia Commons.`
}
