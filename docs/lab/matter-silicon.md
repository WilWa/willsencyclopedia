---
sidebar: false
aside: false
---

<script setup>
import SiliconCrystal from '../../src/lab/matter/SiliconCrystal.vue'
import { SILICON_SOURCES } from '../../src/lab/matter/silicon'
</script>

# Step 11: in between, silicon

<SiliconCrystal />

<p v-for="source in SILICON_SOURCES" :key="source" style="font-size: 13px; margin: 4px 0">{{ source }}</p>
