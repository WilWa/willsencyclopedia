---
sidebar: false
aside: false
---

<script setup>
import WireAndPlastic from '../../src/lab/matter/WireAndPlastic.vue'
import { CONDUCTOR_SOURCES } from '../../src/lab/matter/conductors'
</script>

# Step 10: conductors and insulators

<WireAndPlastic />

<p v-for="source in CONDUCTOR_SOURCES" :key="source" style="font-size: 13px; margin: 4px 0">{{ source }}</p>
