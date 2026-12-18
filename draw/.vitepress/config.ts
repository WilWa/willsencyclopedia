import { defineConfig } from 'vitepress'

// The house site hosts this trace page for signed-in members at /draw/ and saves through its art API.
const HOUSE_ART_BASE = '/api/art/'

export default defineConfig({
  title: 'Draw',
  base: '/draw/',
  cleanUrls: true,
  appearance: false,
  vite: { define: { 'import.meta.env.VITE_ART_BASE': JSON.stringify(HOUSE_ART_BASE) } },
  themeConfig: { nav: [], sidebar: [], search: undefined },
})
