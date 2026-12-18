---
layout: page
sidebar: false
aside: false
navbar: false
---

<script setup>
import TracePage from '../src/lab/TracePage.vue'
import { ZOOM_TRACE } from '../src/lab/traceScenes'
</script>

<div style="padding: 16px 24px">

# Step 1: zoom to atoms

<TracePage :scene="ZOOM_TRACE" />

</div>
