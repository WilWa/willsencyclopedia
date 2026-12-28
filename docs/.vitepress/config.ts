import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig, type DefaultTheme } from 'vitepress'
import { artSave } from './artSave'
import { sceneArt } from './sceneArt'

// Lab pages are for trying out visuals locally; they never go into the published site.
const isBuild = process.argv.includes('build')
// build:preview is the members-only copy on the home server: lab pages included, served under this base.
const PREVIEW_BASE = '/encyclopedia/'
const isPreview = process.argv.includes(PREVIEW_BASE)
const LAB_DIR = fileURLToPath(new URL('../lab/', import.meta.url))

function labPages(): DefaultTheme.SidebarItem[] {
  return readdirSync(LAB_DIR)
    .filter((file) => file.endsWith('.md'))
    .sort()
    .map((file) => {
      const name = file.replace(/\.md$/, '')
      const heading = /^# (.+)$/m.exec(readFileSync(LAB_DIR + file, 'utf8'))?.[1]
      return { text: heading ?? name, link: `/lab/${name}` }
    })
}

const chapters: DefaultTheme.SidebarItem[] = [
  {
    text: 'Computer science',
    items: [{ text: '1. Matter', link: '/01-matter/', items: [{ text: 'Zoom to atoms', link: '/01-matter/01-zoom' }] }],
  },
]

export default defineConfig({
  title: "Will's Encyclopedia",
  description: 'Computer science from the ground up, one step at a time.',
  cleanUrls: true,
  srcExclude: isBuild && !isPreview ? ['lab/**'] : [],
  vite: { plugins: [artSave(), sceneArt(isBuild)] },
  themeConfig: {
    nav: [{ text: 'Start', link: '/01-matter/' }],
    sidebar: isPreview ? [...chapters, { text: 'Lab (members only)', collapsed: true, items: labPages() }] : chapters,
  },
})
