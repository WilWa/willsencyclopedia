---
sidebar: false
aside: false
---

<script setup>
import OppositesAttract from '../../src/lab/matter/OppositesAttract.vue'
import { CHARGE_SOURCES } from '../../src/lab/matter/charges'
</script>

# Step 4: opposites attract

<OppositesAttract />

<p v-for="source in CHARGE_SOURCES" :key="source" style="font-size: 13px; margin: 4px 0">{{ source }}</p>
