<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { formatDocIndex, normalizeCategory, useIndexedPosts, useLoneTrailConfig } from '../composables'

const config = useLoneTrailConfig()
const posts = useIndexedPosts()

const activeSector = ref('')
const curPage = ref(1)
const pageSize = computed(() => config.value.pageSize || 6)

const sectors = computed(() => {
  const map = new Map<string, number>()
  for (const post of posts.value) {
    const cat = normalizeCategory(post.categories)
    map.set(cat, (map.get(cat) || 0) + 1)
  }
  return Array.from(map.entries())
})

const filteredPosts = computed(() => {
  if (!activeSector.value)
    return posts.value
  return posts.value.filter(p => normalizeCategory(p.categories) === activeSector.value)
})

watch(activeSector, () => {
  curPage.value = 1
})

const totalPages = computed(() => Math.max(1, Math.ceil(filteredPosts.value.length / pageSize.value)))

const visiblePosts = computed(() => {
  const start = (curPage.value - 1) * pageSize.value
  return filteredPosts.value.slice(start, start + pageSize.value)
})

const featuredPost = computed(() => (curPage.value === 1 && !activeSector.value ? visiblePosts.value[0] : null))
const regularPosts = computed(() => (curPage.value === 1 && !activeSector.value ? visiblePosts.value.slice(1) : visiblePosts.value))
</script>

<template>
  <LtLayoutShell>
    <div class="lt-container">
      <!-- Asymmetric 12-Col Bento Control Board -->
      <LtHeroBento />

      <!-- Featured Telemetry Post + Archival Post Grid -->
      <LtHazardRule
        code="LOG // STREAM"
        label="MISSION LOGS"
        sublabel="最新归档文献"
      />

      <!-- Quick Sector Filter Strip -->
      <div v-if="sectors.length > 1" class="lt-sector-filter" role="tablist" aria-label="Filter logs by sector">
        <button
          type="button"
          role="tab"
          :aria-selected="!activeSector"
          class="lt-sector-tab"
          :class="{ 'is-active': !activeSector }"
          @click="activeSector = ''"
        >
          <span>ALL // 全部</span>
          <span class="lt-sector-tab__n">{{ formatDocIndex(posts.length) }}</span>
        </button>

        <button
          v-for="[name, count] in sectors"
          :key="name"
          type="button"
          role="tab"
          :aria-selected="activeSector === name"
          class="lt-sector-tab"
          :class="{ 'is-active': activeSector === name }"
          @click="activeSector = activeSector === name ? '' : name"
        >
          <span>{{ name }}</span>
          <span class="lt-sector-tab__n">{{ formatDocIndex(count) }}</span>
        </button>
      </div>

      <Transition name="lt-filter-swap" mode="out-in">
        <div :key="`${activeSector || 'all'}-${curPage}`" class="lt-logs-stage">
          <div v-if="!filteredPosts.length" class="lt-paper-panel lt-empty-logs">
            <span>NO ARCHIVED LOGS DETECTED // 暂无已发布文章</span>
          </div>

          <template v-else>
            <!-- First / Featured Post rendered as wide high-contrast dark Telemetry panel -->
            <div v-if="featuredPost" class="lt-featured-wrap">
              <LtPostCard :post="featuredPost" variant="telemetry" />
            </div>

            <!-- Remaining Posts rendered as crisp warm-ivory Archival Specimen Cards -->
            <div
              v-if="regularPosts.length"
              class="lt-posts-grid"
              :class="{ 'is-single': regularPosts.length === 1 }"
            >
              <LtPostCard
                v-for="post in regularPosts"
                :key="post.path"
                :post="post"
                variant="archival"
              />
            </div>

            <LtPagination
              :cur-page="curPage"
              :total-pages="totalPages"
              @change="curPage = $event"
            />
          </template>
        </div>
      </Transition>

      <!-- Render optional markdown content in index.md if provided -->
      <div class="lt-home-extra">
        <RouterView />
      </div>
    </div>
  </LtLayoutShell>
</template>

<style scoped>
.lt-sector-filter {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  margin-bottom: 1.25rem;
}

.lt-sector-tab {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.34rem 0.72rem;
  background-color: var(--lt-bg-paper);
  border: 1px solid var(--lt-border-hairline);
  color: var(--lt-text-secondary);
  font-family: var(--lt-font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.08em;
  cursor: pointer;
  transition: background-color 150ms var(--lt-ease-mech), color 150ms var(--lt-ease-mech), border-color 150ms var(--lt-ease-mech);
}

.lt-sector-tab:hover {
  border-color: var(--lt-accent-vermilion);
  color: var(--lt-text-primary);
}

.lt-sector-tab.is-active {
  background-color: var(--lt-specimen-bg);
  border-color: var(--lt-accent-vermilion);
  color: var(--lt-specimen-text);
}

.lt-sector-tab__n {
  font-size: 0.62rem;
  color: var(--lt-accent-vermilion);
  font-weight: 700;
}

.lt-sector-tab.is-active .lt-sector-tab__n {
  color: var(--lt-accent-amber);
}

.lt-featured-wrap {
  margin-bottom: 1.25rem;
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

.lt-empty-logs {
  padding: 2.5rem 1.5rem;
  text-align: center;
  font-family: var(--lt-font-mono);
  font-size: 0.8rem;
  letter-spacing: 0.1em;
  color: var(--lt-text-muted);
}

.lt-home-extra:empty {
  display: none;
}
</style>
