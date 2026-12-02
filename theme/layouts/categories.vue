<script setup lang="ts">
import { computed, ref } from 'vue'
import { formatDocIndex, normalizeCategory, useIndexedPosts } from '../composables'

const posts = useIndexedPosts()
const activeSector = ref('')

const sectors = computed(() => {
  const map = new Map<string, number>()
  for (const post of posts.value) {
    const cat = normalizeCategory(post.categories)
    map.set(cat, (map.get(cat) || 0) + 1)
  }
  return Array.from(map.entries()).sort((a, b) => b[1] - a[1])
})

const filteredPosts = computed(() => {
  if (!activeSector.value)
    return posts.value
  return posts.value.filter(p => normalizeCategory(p.categories) === activeSector.value)
})
</script>

<template>
  <LtLayoutShell>
    <div class="lt-container">
      <header class="lt-page-banner lt-console-panel lt-crosshair">
        <div class="lt-page-banner__top">
          <span>SECTOR DIRECTORY // 实验室分区目录</span>
          <span>{{ formatDocIndex(sectors.length) }} SECTORS</span>
        </div>
        <h1 class="lt-page-banner__title lt-echo-title" data-echo="SECTORS">
          SECTORS
        </h1>
        <p class="lt-page-banner__sub">
          按研究分区归类的技术文档与设计研究档案。
        </p>
        <LtMissionStripe thickness="4px" />
      </header>

      <div class="lt-sector-grid">
        <button
          type="button"
          class="lt-sector-card lt-paper-panel lt-crosshair"
          :class="{ 'is-active': !activeSector }"
          @click="activeSector = ''"
        >
          <span class="lt-sector-card__code">SEC.00 // ALL</span>
          <span class="lt-sector-card__name">全部分区</span>
          <span class="lt-sector-card__count">{{ formatDocIndex(posts.length) }}</span>
        </button>

        <button
          v-for="([name, count], idx) in sectors"
          :key="name"
          type="button"
          class="lt-sector-card lt-paper-panel lt-crosshair"
          :class="{ 'is-active': activeSector === name }"
          @click="activeSector = activeSector === name ? '' : name"
        >
          <span class="lt-sector-card__code">SEC.{{ formatDocIndex(idx + 1) }}</span>
          <span class="lt-sector-card__name">{{ name }}</span>
          <span class="lt-sector-card__count">{{ formatDocIndex(count) }}</span>
        </button>
      </div>

      <LtHazardRule
        :code="activeSector ? `SECTOR // ${activeSector}` : 'ALL // SECTORS'"
        :label="activeSector || 'ALL RECORDS'"
        :sublabel="`${filteredPosts.length} 篇文献`"
      />

      <Transition name="lt-filter-swap" mode="out-in">
        <div
          :key="activeSector || 'all'"
          class="lt-posts-grid"
          :class="{ 'is-single': filteredPosts.length === 1 }"
        >
          <LtPostCard
            v-for="post in filteredPosts"
            :key="post.path"
            :post="post"
            variant="archival"
          />
        </div>
      </Transition>
    </div>
  </LtLayoutShell>
</template>

<style scoped>
.lt-page-banner {
  margin-bottom: 1.5rem;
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

.lt-sector-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
  gap: 0.9rem;
}

.lt-sector-card {
  text-align: left;
  padding: 1.15rem 1.2rem;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  cursor: pointer;
}

.lt-sector-card:hover {
  border-color: var(--lt-accent-vermilion);
}

.lt-sector-card.is-active {
  background-color: var(--lt-bg-console);
  color: var(--lt-text-on-console);
  border-color: var(--lt-accent-vermilion);
}

.lt-sector-card__code {
  font-family: var(--lt-font-mono);
  font-size: 0.64rem;
  letter-spacing: 0.12em;
  color: var(--lt-accent-vermilion);
  font-weight: 700;
}

.lt-sector-card__name {
  font-family: var(--lt-font-display);
  font-size: 1.12rem;
  font-weight: 700;
}

.lt-sector-card__count {
  margin-top: auto;
  font-family: var(--lt-font-display);
  font-size: 2rem;
  font-weight: 700;
  line-height: 1;
  color: var(--lt-text-muted);
}

.lt-sector-card.is-active .lt-sector-card__count {
  color: var(--lt-accent-amber);
}

.lt-posts-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.15rem;
}

@media (min-width: 768px) {
  .lt-posts-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .lt-posts-grid.is-single {
    grid-template-columns: 1fr;
  }
}
</style>
