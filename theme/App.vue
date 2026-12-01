<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { useLoneTrailConfig, useModeAndCrt, useSearchModal } from './composables'

const config = useLoneTrailConfig()
const { initModeAndCrt } = useModeAndCrt()
const { toggleSearch } = useSearchModal()

function onGlobalKeydown(e: KeyboardEvent) {
  if (config.value.search.enabled === false)
    return
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    toggleSearch()
  }
}

onMounted(() => {
  initModeAndCrt()
  window.addEventListener('keydown', onGlobalKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onGlobalKeydown)
})
</script>

<template>
  <LtOrbitalBackdrop />
  <LtRouteTransition />
  <LtCrtOverlay />
  <LtSearchModal />
  <LtImageLightbox />
  <LtBackToTop />
  <LtCassettePlayer />
</template>
