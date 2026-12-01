<script setup lang="ts">
import { useOutline } from 'valaxy'
import { computed, ref } from 'vue'
import { useScrollTelemetry } from '../composables'

const { headers } = useOutline()
const { scrollProgress } = useScrollTelemetry()
const open = ref(false)

const flatHeaders = computed(() => {
  const list: Array<{ title: string; link: string; level: number }> = []
  function walk(items: any[]) {
    for (const item of items || []) {
      list.push({
        title: item.title,
        link: item.link,
        level: item.level || 2,
      })
      if (item.children?.length)
        walk(item.children)
    }
  }
  walk(headers.value as any[])
  return list
})
</script>

<template>
  <div v-if="flatHeaders.length" class="lt-mobile-toc lt-paper-panel">
    <button
      type="button"
      class="lt-mobile-toc__trigger"
      :aria-expanded="open"
      @click="open = !open"
    >
      <span class="lt-mobile-toc__left">
        <span class="lt-diamond lt-diamond--solid" />
        <span>INDEX // 章节目录</span>
        <span class="lt-mobile-toc__count">{{ String(flatHeaders.length).padStart(2, '0') }}</span>
      </span>
      <span class="lt-mobile-toc__right">
        <span class="lt-mobile-toc__pct">{{ String(scrollProgress).padStart(2, '0') }}%</span>
        <span>{{ open ? '▲' : '▼' }}</span>
      </span>
    </button>

    <Transition name="lt-mtoc">
      <nav v-if="open" class="lt-mobile-toc__list" aria-label="Mobile Table of Contents">
        <a
          v-for="(item, idx) in flatHeaders"
          :key="item.link"
          :href="item.link"
          class="lt-mobile-toc__item"
          :class="[`lt-mobile-toc__item--l${Math.min(4, item.level)}`]"
          @click="open = false"
        >
          <span class="lt-mobile-toc__idx">{{ String(idx + 1).padStart(2, '0') }}</span>
          <span>{{ item.title }}</span>
        </a>
      </nav>
    </Transition>
  </div>
</template>

<style scoped>
.lt-mobile-toc {
  margin-bottom: 1.15rem;
  overflow: hidden;
  border-color: var(--lt-border-strong);
}

@media (min-width: 1024px) {
  .lt-mobile-toc {
    display: none;
  }
}

.lt-mobile-toc__trigger {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.72rem 1rem;
  background-color: var(--lt-bg-console);
  color: var(--lt-text-on-console);
  border: none;
  font-family: var(--lt-font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.1em;
  cursor: pointer;
}

.lt-mobile-toc__left {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.lt-mobile-toc__left .lt-diamond {
  color: var(--lt-accent-vermilion);
}

.lt-mobile-toc__count {
  padding: 0.08rem 0.35rem;
  border: 1px solid rgba(236, 229, 214, 0.25);
  color: var(--lt-accent-amber);
}

.lt-mobile-toc__right {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  color: var(--lt-text-on-console-muted);
}

.lt-mobile-toc__pct {
  color: var(--lt-accent-vermilion);
  font-weight: 700;
}

.lt-mobile-toc__list {
  display: flex;
  flex-direction: column;
  padding: 0.35rem 0;
  background-color: var(--lt-bg-paper);
  border-top: 1px solid var(--lt-border-strong);
}

.lt-mobile-toc__item {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  padding: 0.48rem 1rem;
  font-size: 0.82rem;
  color: var(--lt-text-secondary);
  border-bottom: 1px solid var(--lt-border-hairline);
}

.lt-mobile-toc__item:last-child {
  border-bottom: none;
}

.lt-mobile-toc__item--l3 {
  padding-left: 1.75rem;
  font-size: 0.78rem;
}

.lt-mobile-toc__item--l4 {
  padding-left: 2.3rem;
  font-size: 0.76rem;
}

.lt-mobile-toc__idx {
  font-family: var(--lt-font-mono);
  font-size: 0.64rem;
  color: var(--lt-accent-vermilion);
  font-weight: 700;
}

.lt-mtoc-enter-active,
.lt-mtoc-leave-active {
  transition: opacity 180ms var(--lt-ease-mech);
}

.lt-mtoc-enter-from,
.lt-mtoc-leave-to {
  opacity: 0;
}
</style>
