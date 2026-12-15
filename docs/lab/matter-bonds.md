---
sidebar: false
aside: false
---

<script setup>
import JoiningAtoms from '../../src/lab/matter/JoiningAtoms.vue'
import { BOND_SOURCES } from '../../src/lab/matter/bonds'
</script>

# Step 8: atoms join up

<JoiningAtoms />

<p v-for="source in BOND_SOURCES" :key="source" style="font-size: 13px; margin: 4px 0">{{ source }}</p>
