---
sidebar: false
aside: false
---

<script setup>
import StarForge from '../../src/lab/matter/StarForge.vue'
import { ORIGIN_SOURCES } from '../../src/lab/matter/origins'
</script>

# Step 3: where atoms come from

<StarForge />

<p v-for="source in ORIGIN_SOURCES" :key="source" style="font-size: 13px; margin: 4px 0">{{ source }}</p>
