import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { h, onMounted } from 'vue'
import StepMarker from '../../../src/chapters/StepMarker.vue'
import AccentMenu from '../../../src/site/AccentMenu.vue'
import AccentScreenRow from '../../../src/site/AccentScreenRow.vue'
import { restoreAccent } from '../../../src/site/accentChoice'

export default {
  extends: DefaultTheme,
  Layout: () =>
    h(DefaultTheme.Layout, null, {
      'doc-before': () => h(StepMarker),
      'nav-bar-content-after': () => h(AccentMenu),
      'nav-screen-content-after': () => h(AccentScreenRow),
    }),
  setup: () => onMounted(() => restoreAccent()),
} satisfies Theme
