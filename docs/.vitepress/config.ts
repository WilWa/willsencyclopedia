import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig, type DefaultTheme } from 'vitepress'
import { finalSteps } from '../../src/chapters/chapter'
import { MATTER } from '../../src/chapters/matter'
import { buildModeOf } from '../../src/site/buildMode'
import { artSave } from './artSave'
import { sceneArt } from './sceneArt'
import { addStepLinks } from './stepLinks'

// Lab pages are for trying out visuals locally; they never go into the published site.
const { isBuild, isPreview, showsLab } = buildModeOf(process.argv)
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
    items: [{ text: `${MATTER.number}. ${MATTER.title}`, link: MATTER.link, items: finalSteps(MATTER) }],
  },
]

export default defineConfig({
  title: "Will's Encyclopedia",
  description: 'Computer science from the ground up, one step at a time.',
  cleanUrls: true,
  srcExclude: showsLab ? [] : ['lab/**'],
  transformPageData: addStepLinks,
  vite: { plugins: [artSave(), sceneArt(isBuild)] },
  themeConfig: {
    nav: [{ text: 'Start', link: '/01-matter/' }],
    sidebar: isPreview ? [...chapters, { text: 'Lab (members only)', collapsed: true, items: labPages() }] : chapters,
  },
})
