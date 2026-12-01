<script setup lang="ts">
import { computed } from 'vue'
import type { IndexedPost } from '../composables'
import { formatIsoDate, normalizeCategory, useIndexedPosts } from '../composables'

const posts = useIndexedPosts()

const groupedByYear = computed(() => {
  const map = new Map<string, IndexedPost[]>()
  for (const post of posts.value) {
    const year = formatIsoDate(post.date).slice(0, 4)
    const list = map.get(year) || []
    list.push(post)
    map.set(year, list)
  }
  return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]))
})
</script>

<template>
  <LtLayoutShell>
    <div class="lt-container">
      <header class="lt-page-banner lt-console-panel lt-crosshair">
        <div class="lt-page-banner__top">
          <span>CHRONOLOGICAL TIMELINE // 时间轴档案</span>
          <span>TOTAL {{ String(posts.length).padStart(2, '0') }} RECORDS</span>
        </div>
        <h1 class="lt-page-banner__title lt-echo-title" data-echo="ARCHIVES">
          ARCHIVES
        </h1>
        <p class="lt-page-banner__sub">
          按发射周期编目的全部观测与技术文献记录。
        </p>
        <LtMissionStripe thickness="4px" />
      </header>

      <div class="lt-timeline">
        <section v-for="[year, list] in groupedByYear" :key="year" class="lt-cycle">
          <div class="lt-cycle__head">
            <span class="lt-cycle__year">CYCLE // {{ year }}</span>
            <span class="lt-cycle__count">{{ String(list.length).padStart(2, '0') }} LOGS</span>
          </div>

          <div class="lt-cycle__list">
            <RouterLink
              v-for="(post, idx) in list"
              :key="post.path"
              :to="post.path || '/'"
              class="lt-cycle__row lt-paper-panel lt-stagger"
              :style="{ '--lt-stagger-index': Math.min(idx, 8) }"
            >
              <span class="lt-cycle__tick" aria-hidden="true" />
              <span class="lt-cycle__code">{{ post.docCode }}</span>
              <span class="lt-cycle__date">{{ formatIsoDate(post.date) }}</span>
              <span class="lt-cycle__title">{{ post.title }}</span>
              <span class="lt-cycle__cat">{{ normalizeCategory(post.categories) }}</span>
            </RouterLink>
          </div>
        </section>
      </div>
    </div>
  </LtLayoutShell>
</template>

<style scoped>
.lt-page-banner {
  margin-bottom: 2rem;
  overflow: hidden;
}

.lt-page-banner__top {
  display: flex;
  justify-content: space-between;
  padding: 0.7rem 1.4rem;
  border-bottom: 1px solid rgba(236, 229, 214, 0.16);
  font-family: var(--lt-font-mono);
  font-size: 0.66rem;
  letter-spacing: 0.12em;
  color: var(--lt-accent-amber);
}

.lt-page-banner__title {
  margin: 1.2rem 1.4rem 0;
  font-size: clamp(2rem, 4vw, 2.9rem);
  color: var(--lt-text-on-console);
}

.lt-page-banner__sub {
  margin: 0.55rem 1.4rem 1.35rem;
  font-size: 0.9rem;
  color: var(--lt-text-on-console-muted);
}

.lt-cycle {
  margin-bottom: 2.25rem;
}

.lt-cycle__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 0.55rem;
  border-bottom: 2px solid var(--lt-border-strong);
  margin-bottom: 0.9rem;
}

.lt-cycle__year {
  font-family: var(--lt-font-display);
  font-size: 1.35rem;
  font-weight: 700;
  letter-spacing: 0.06em;
}

.lt-cycle__count {
  font-family: var(--lt-font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.12em;
  color: var(--lt-accent-vermilion);
  font-weight: 700;
}

.lt-cycle__list {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  padding-left: 1rem;
  border-left: 1px dashed var(--lt-border-strong);
}

.lt-cycle__row {
  position: relative;
  display: grid;
  grid-template-columns: auto auto 1fr auto;
  align-items: center;
  gap: 0.9rem;
  padding: 0.85rem 1.15rem;
}

.lt-cycle__row:hover {
  border-color: var(--lt-accent-vermilion);
  transform: translateX(3px);
}

.lt-cycle__tick {
  position: absolute;
  left: -1.32rem;
  width: 9px;
  height: 9px;
  background-color: var(--lt-accent-vermilion);
  transform: rotate(45deg);
}

.lt-cycle__code {
  font-family: var(--lt-font-mono);
  font-size: 0.7rem;
  font-weight: 700;
  color: var(--lt-accent-vermilion);
}

.lt-cycle__date {
  font-family: var(--lt-font-mono);
  font-size: 0.76rem;
  color: var(--lt-text-muted);
}

.lt-cycle__title {
  font-family: var(--lt-font-display);
  font-size: 1.02rem;
  font-weight: 600;
}

.lt-cycle__cat {
  display: none;
  font-family: var(--lt-font-mono);
  font-size: 0.66rem;
  letter-spacing: 0.08em;
  padding: 0.16rem 0.5rem;
  border: 1px solid var(--lt-border-hairline);
  color: var(--lt-text-muted);
  text-transform: uppercase;
}

@media (min-width: 640px) {
  .lt-cycle__cat {
    display: inline-block;
  }
}
</style>
