<script setup lang="ts">
import { useOutline } from 'valaxy'
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useScrollTelemetry } from '../composables'

const { headers } = useOutline()
const { scrollProgress } = useScrollTelemetry()
const activeId = ref('')
const listRef = ref<HTMLElement | null>(null)

watch(activeId, async (id) => {
  if (!id || !listRef.value)
    return
  await nextTick()
  const container = listRef.value
  if (!container || container.scrollHeight <= container.clientHeight)
    return
  const activeEl = container.querySelector('.lt-toc__item.is-active') as HTMLElement | null
  if (!activeEl)
    return
  const itemTop = activeEl.offsetTop
  const itemBottom = itemTop + activeEl.offsetHeight
  if (itemTop < container.scrollTop) {
    container.scrollTo({ top: Math.max(0, itemTop - 12), behavior: 'smooth' })
  }
  else if (itemBottom > container.scrollTop + container.clientHeight) {
    container.scrollTo({ top: itemBottom - container.clientHeight + 12, behavior: 'smooth' })
  }
})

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

const ringCircumference = 2 * Math.PI * 26
const ringOffset = computed(() => ringCircumference * (1 - scrollProgress.value / 100))

function syncActiveHeading() {
  if (typeof document === 'undefined' || !flatHeaders.value.length)
    return
  let current = flatHeaders.value[0]?.link?.slice(1) || ''
  for (const h of flatHeaders.value) {
    const id = decodeURIComponent(h.link.replace(/^#/, ''))
    const el = document.getElementById(id)
    if (el) {
      const top = el.getBoundingClientRect().top
      if (top <= 140)
        current = h.link.replace(/^#/, '')
    }
  }
  activeId.value = current
}

watch(flatHeaders, async () => {
  await nextTick()
  syncActiveHeading()
})

onMounted(() => {
  syncActiveHeading()
  window.addEventListener('scroll', syncActiveHeading, { passive: true })
})

onUnmounted(() => {
  if (typeof window !== 'undefined')
    window.removeEventListener('scroll', syncActiveHeading)
})
</script>

<template>
  <aside class="lt-toc lt-paper-panel lt-crosshair" aria-label="Telemetry Table of Contents">
    <!-- Orbital Reading Progress Gauge -->
    <div class="lt-toc__gauge">
      <svg class="lt-toc__ring" viewBox="0 0 64 64" fill="none">
        <circle cx="32" cy="32" r="29" stroke="var(--lt-border-hairline)" stroke-width="1" stroke-dasharray="3 3" />
        <circle cx="32" cy="32" r="26" stroke="var(--lt-border-hairline)" stroke-width="3" />
        <circle
          cx="32"
          cy="32"
          r="26"
          stroke="var(--lt-accent-vermilion)"
          stroke-width="3"
          stroke-linecap="butt"
          :stroke-dasharray="ringCircumference"
          :stroke-dashoffset="ringOffset"
          transform="rotate(-90 32 32)"
        />
      </svg>
      <div class="lt-toc__gauge-meta">
        <span class="lt-toc__gauge-k">READ TELEMETRY</span>
        <span class="lt-toc__gauge-v">{{ String(scrollProgress).padStart(3, '0') }}%</span>
        <span class="lt-toc__gauge-sub">轨道阅读进度</span>
      </div>
    </div>

    <div class="lt-toc__section-head">
      <span>INDEX // 章节目录</span>
      <span>{{ String(flatHeaders.length).padStart(2, '0') }}</span>
    </div>

    <nav v-if="flatHeaders.length" ref="listRef" class="lt-toc__list">
      <a
        v-for="(item, idx) in flatHeaders"
        :key="item.link"
        :href="item.link"
        class="lt-toc__item"
        :class="[
          `lt-toc__item--l${Math.min(4, item.level)}`,
          { 'is-active': activeId === item.link.replace(/^#/, '') },
        ]"
      >
        <span class="lt-toc__idx">{{ String(idx + 1).padStart(2, '0') }}</span>
        <span class="lt-toc__text">{{ item.title }}</span>
      </a>
    </nav>
    <div v-else class="lt-toc__empty">
      NO SECTION HEADINGS // 单节文档
    </div>
  </aside>
</template>

<style scoped>
.lt-toc {
  position: sticky;
  top: calc(var(--lt-header-h) + 20px);
  overflow: hidden;
}

.lt-toc__gauge {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  padding: 0.95rem 1rem;
  background-color: var(--lt-bg-console);
  color: var(--lt-text-on-console);
  border-bottom: 1px solid var(--lt-border-strong);
}

.lt-toc__ring {
  width: 58px;
  height: 58px;
  flex-shrink: 0;
}

.lt-toc__gauge-meta {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
}

.lt-toc__gauge-k {
  font-family: var(--lt-font-mono);
  font-size: 0.6rem;
  letter-spacing: 0.12em;
  color: var(--lt-text-on-console-muted);
}

.lt-toc__gauge-v {
  font-family: var(--lt-font-display);
  font-size: 1.55rem;
  font-weight: 700;
  color: var(--lt-accent-vermilion);
}

.lt-toc__gauge-sub {
  font-size: 0.68rem;
  color: var(--lt-text-on-console-muted);
}

.lt-toc__section-head {
  display: flex;
  justify-content: space-between;
  padding: 0.55rem 0.95rem;
  border-bottom: 1px solid var(--lt-border-hairline);
  font-family: var(--lt-font-mono);
  font-size: 0.64rem;
  letter-spacing: 0.1em;
  color: var(--lt-text-muted);
}

.lt-toc__list {
  display: flex;
  flex-direction: column;
  max-height: 55vh;
  overflow-y: auto;
  padding: 0.45rem 0;
}

.lt-toc__item {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  padding: 0.42rem 0.95rem;
  border-left: 3px solid transparent;
  font-size: 0.8rem;
  line-height: 1.4;
  color: var(--lt-text-muted);
  transition: color 150ms var(--lt-ease-mech), border-color 150ms var(--lt-ease-mech), background-color 150ms var(--lt-ease-mech);
}

.lt-toc__item--l3 {
  padding-left: 1.55rem;
  font-size: 0.76rem;
}

.lt-toc__item--l4 {
  padding-left: 2.1rem;
  font-size: 0.74rem;
}

.lt-toc__item:hover {
  color: var(--lt-text-primary);
  background-color: var(--lt-bg-paper-alt);
}

.lt-toc__item.is-active {
  color: var(--lt-text-primary);
  font-weight: 600;
  border-left-color: var(--lt-accent-vermilion);
  background-color: var(--lt-accent-vermilion-soft);
}

.lt-toc__idx {
  font-family: var(--lt-font-mono);
  font-size: 0.62rem;
  color: var(--lt-accent-vermilion);
  flex-shrink: 0;
}

.lt-toc__empty {
  padding: 1rem;
  font-family: var(--lt-font-mono);
  font-size: 0.66rem;
  color: var(--lt-text-muted);
}
</style>
