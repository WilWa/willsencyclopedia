---
sidebar: false
aside: false
---

<script setup>
import ZoomToAtoms from '../../src/lab/matter/ZoomToAtoms.vue'
import { SOURCES } from '../../src/lab/matter/scale'
</script>

# Step 1: everything is made of atoms

<ZoomToAtoms />

<p v-for="source in SOURCES" :key="source" style="font-size: 13px; margin: 4px 0">{{ source }}</p>
