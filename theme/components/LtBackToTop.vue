<script setup lang="ts">
import { computed } from 'vue'
import { useScrollTelemetry } from '../composables'

const { scrollY, scrollProgress } = useScrollTelemetry()
const visible = computed(() => scrollY.value > 320)

function scrollToTop() {
  if (typeof window === 'undefined')
    return
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <Transition name="lt-btt">
    <button
      v-if="visible"
      type="button"
      class="lt-btt"
      title="Return to Top // 返回顶部"
      aria-label="Back to top"
      @click="scrollToTop"
    >
      <span class="lt-btt__arrow">↑</span>
      <span class="lt-btt__label">TOP</span>
      <span class="lt-btt__pct">{{ String(scrollProgress).padStart(2, '0') }}%</span>
    </button>
  </Transition>
</template>

<style scoped>
.lt-btt {
  position: fixed;
  right: 16px;
  bottom: 60px;
  z-index: 58;
  height: 32px;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0 0.68rem;
  background-color: var(--lt-bg-paper);
  color: var(--lt-text-primary);
  border: 1px solid var(--lt-border-strong);
  font-family: var(--lt-font-mono);
  font-size: 0.64rem;
  letter-spacing: 0.1em;
  cursor: pointer;
  transition: background-color 150ms var(--lt-ease-mech), color 150ms var(--lt-ease-mech), border-color 150ms var(--lt-ease-mech), transform 150ms var(--lt-ease-mech);
}

.lt-btt:hover {
  background-color: var(--lt-accent-vermilion);
  border-color: var(--lt-accent-vermilion);
  color: #f6f2e7;
  transform: translateY(-2px);
}

.lt-btt__arrow {
  font-weight: 700;
  color: var(--lt-accent-vermilion);
}

.lt-btt:hover .lt-btt__arrow,
.lt-btt:hover .lt-btt__pct {
  color: #f6f2e7;
}

.lt-btt__pct {
  color: var(--lt-text-muted);
}

.lt-btt-enter-active,
.lt-btt-leave-active {
  transition: opacity 180ms var(--lt-ease-mech), transform 180ms var(--lt-ease-mech);
}

.lt-btt-enter-from,
.lt-btt-leave-to {
  opacity: 0;
  transform: translateY(8px);
}
</style>
