<script setup lang="ts">
import { useRoute } from 'vue-router'
import { useLoneTrailConfig } from '../composables'

const config = useLoneTrailConfig()
const route = useRoute()
</script>

<template>
  <div class="lt-shell" :class="{ 'lt-drafting-grid': config.draftingGrid !== false }">
    <LtHeader />
    <div :key="route.path" class="lt-main lt-page-reveal">
      <slot />
    </div>
    <LtFooter />
  </div>
</template>

<style scoped>
.lt-shell {
  position: relative;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  z-index: 1;
}

.lt-main {
  position: relative;
  z-index: 5;
  flex: 1;
  padding-top: 1.75rem;
  padding-bottom: 2.5rem;
}
</style>
