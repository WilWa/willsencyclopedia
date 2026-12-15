import { defineConfig } from 'vitepress'

// Lab pages are for trying out visuals locally; they never go into the published site.
// Typed locally so the config needs no Node type package.
const commandLine = (globalThis as { process?: { argv: string[] } }).process?.argv ?? []
const isBuild = commandLine.includes('build')

export default defineConfig({
  title: "Will's Encyclopedia",
  description: 'Computer science from the ground up, one step at a time.',
  cleanUrls: true,
  srcExclude: isBuild ? ['lab/**'] : [],
  themeConfig: {
    nav: [{ text: 'Start', link: '/01-matter/' }],
    sidebar: [{ text: 'Computer science', items: [{ text: '1. Matter', link: '/01-matter/' }] }],
  },
})
