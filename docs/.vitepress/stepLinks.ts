import type { PageData } from 'vitepress'
import { MATTER } from '../../src/chapters/matter'
import { stepPlaceOf } from '../../src/chapters/stepPlace'

/** Gives each step page its marker, and footer links from the chapter list instead of the sidebar. */
export function addStepLinks(page: PageData): void {
  const place = stepPlaceOf(MATTER, `/${page.relativePath.replace(/\.md$/, '')}`)
  if (!place) return
  page.frontmatter.stepPlace = place
  page.frontmatter.prev = place.previous ?? false
  page.frontmatter.next = place.next ?? false
}
