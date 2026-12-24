import pluginVue from 'eslint-plugin-vue'
import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'

export default defineConfigWithVueTs(
  {
    ignores: [
      'node_modules/**',
      'docs/.vitepress/cache/**',
      'docs/.vitepress/dist/**',
      'docs/.vitepress/dist-preview/**',
      'draw/.vitepress/cache/**',
      'draw/.vitepress/dist/**',
    ],
  },
  // Formatting belongs to Prettier; ESLint keeps to correctness.
  pluginVue.configs['flat/essential'],
  vueTsConfigs.recommended,
)
