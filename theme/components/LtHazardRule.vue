<script setup lang="ts">
defineProps<{
  code?: string
  label?: string
  sublabel?: string
}>()
</script>

<template>
  <div class="lt-hazard-rule">
    <div class="lt-hazard-rule__meta">
      <span v-if="code" class="lt-hazard-rule__code">{{ code }}</span>
      <span v-if="label" class="lt-hazard-rule__label">{{ label }}</span>
      <span v-if="sublabel" class="lt-hazard-rule__sub">{{ sublabel }}</span>
    </div>
    <div class="lt-hazard-rule__bar lt-hazard-stripe" aria-hidden="true" />
  </div>
</template>

<style scoped>
.lt-hazard-rule {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin: 2rem 0 1.25rem;
}

.lt-hazard-rule__meta {
  display: inline-flex;
  align-items: center;
  gap: 0.65rem;
  flex-shrink: 0;
  font-family: var(--lt-font-mono);
}

.lt-hazard-rule__code {
  background-color: var(--lt-specimen-bg);
  color: var(--lt-specimen-text);
  font-size: 0.66rem;
  letter-spacing: 0.12em;
  padding: 0.22rem 0.5rem;
  text-transform: uppercase;
}

.lt-hazard-rule__label {
  font-family: var(--lt-font-display);
  font-size: 0.92rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--lt-text-primary);
}

.lt-hazard-rule__sub {
  font-size: 0.7rem;
  letter-spacing: 0.08em;
  color: var(--lt-text-muted);
}

.lt-hazard-rule__bar {
  flex: 1;
  height: 10px;
  border-top: 1px solid var(--lt-border-strong);
  border-bottom: 1px solid var(--lt-border-strong);
  opacity: 0.78;
}
</style>
