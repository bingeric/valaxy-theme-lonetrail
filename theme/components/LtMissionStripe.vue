<script setup lang="ts">
import { computed } from 'vue'
import { useLoneTrailConfig } from '../composables'

const props = withDefaults(defineProps<{
  direction?: 'horizontal' | 'vertical'
  thickness?: string
}>(), {
  direction: 'horizontal',
  thickness: '4px',
})

const config = useLoneTrailConfig()
const colors = computed(() => config.value.missionStripeColors)
</script>

<template>
  <div
    class="lt-mission-stripe"
    :class="[`lt-mission-stripe--${props.direction}`]"
    :style="props.direction === 'horizontal'
      ? { height: props.thickness }
      : { width: props.thickness }"
    aria-hidden="true"
  >
    <span
      v-for="(color, idx) in colors"
      :key="idx"
      class="lt-mission-stripe__seg"
      :style="{ backgroundColor: color }"
    />
  </div>
</template>

<style scoped>
.lt-mission-stripe {
  display: flex;
  overflow: hidden;
  flex-shrink: 0;
}

.lt-mission-stripe--horizontal {
  flex-direction: row;
  width: 100%;
}

.lt-mission-stripe--vertical {
  flex-direction: column;
  height: 100%;
}

.lt-mission-stripe__seg {
  flex: 1 1 25%;
}
</style>
