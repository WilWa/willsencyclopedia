import { defineConfig } from 'vitepress'

export default defineConfig({
  title: "Will's Encyclopedia",
  description: 'Computer science from the ground up, one step at a time.',
  cleanUrls: true,
  themeConfig: {
    nav: [{ text: 'Start', link: '/01-matter/' }],
    sidebar: [{ text: 'Computer science', items: [{ text: '1. Matter', link: '/01-matter/' }] }],
  },
})
