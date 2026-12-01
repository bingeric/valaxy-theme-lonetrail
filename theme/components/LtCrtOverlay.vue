<script setup lang="ts">
import { useLoneTrailConfig } from '../composables'

const config = useLoneTrailConfig()
</script>

<template>
  <div v-if="config.crtOverlay.enabled !== false" class="lt-crt-layer" aria-hidden="true">
    <div class="lt-paper-grain" />
    <div class="lt-crt-vignette" />
  </div>
</template>
