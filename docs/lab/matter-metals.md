---
sidebar: false
aside: false
---

<script setup>
import ElectronSea from '../../src/lab/matter/ElectronSea.vue'
import { METAL_SOURCES } from '../../src/lab/matter/metals'
</script>

# Step 9: metals, electrons that wander

<ElectronSea />

<p v-for="source in METAL_SOURCES" :key="source" style="font-size: 13px; margin: 4px 0">{{ source }}</p>
