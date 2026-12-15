---
sidebar: false
aside: false
---

<script setup>
import InsideAtom from '../../src/lab/matter/InsideAtom.vue'
import { SOURCES } from '../../src/lab/matter/scale'
</script>

# Step 2: inside an atom

<InsideAtom />

<p v-for="source in SOURCES" :key="source" style="font-size: 13px; margin: 4px 0">{{ source }}</p>
