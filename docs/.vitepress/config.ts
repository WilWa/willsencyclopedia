import { defineConfig } from 'vitepress'
import { artSave } from './artSave'

// Lab pages are for trying out visuals locally; they never go into the published site.
const isBuild = process.argv.includes('build')

export default defineConfig({
  title: "Will's Encyclopedia",
  description: 'Computer science from the ground up, one step at a time.',
  cleanUrls: true,
  srcExclude: isBuild ? ['lab/**'] : [],
  vite: { plugins: [artSave()] },
  themeConfig: {
    nav: [{ text: 'Start', link: '/01-matter/' }],
    sidebar: [{ text: 'Computer science', items: [{ text: '1. Matter', link: '/01-matter/' }] }],
  },
})
