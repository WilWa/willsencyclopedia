---
layout: page
sidebar: false
aside: false
---

<script setup>
import TracePage from '../../src/lab/TracePage.vue'
import { ATOM_TRACE } from '../../src/lab/traceScenes'
</script>

<div style="padding: 16px 24px">

# Trace: atom

<TracePage :scene="ATOM_TRACE" />

</div>
