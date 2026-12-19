---
layout: page
sidebar: false
aside: false
navbar: false
title: 'Step 1: zoom to atoms'
---

<script setup>
import TracePage from '../src/lab/TracePage.vue'
import { ZOOM_TRACE } from '../src/lab/traceScenes'
</script>

<TracePage :scene="ZOOM_TRACE" />
