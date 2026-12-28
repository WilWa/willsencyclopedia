/** The members-only copy on the home server is built under this base. */
const PREVIEW_BASE = '/encyclopedia/'

export interface BuildMode {
  isBuild: boolean
  isPreview: boolean
  showsLab: boolean
}

export function buildModeOf(args: string[]): BuildMode {
  const isBuild = args.includes('build')
  const isPreview = args.includes(PREVIEW_BASE)
  return { isBuild, isPreview, showsLab: !isBuild || isPreview }
}
