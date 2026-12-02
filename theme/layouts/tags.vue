<script setup lang="ts">
import { useTags } from 'valaxy'
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { normalizeTags, useIndexedPosts } from '../composables'

const tagsMap = useTags()
const posts = useIndexedPosts()
const route = useRoute()
const router = useRouter()

const activeTag = ref<string>(String(route.query.tag || ''))

watch(() => route.query.tag, (val) => {
  activeTag.value = val ? String(val) : ''
})

const sortedTags = computed(() =>
  Array.from(tagsMap.value.entries()).sort((a, b) => b[1].count - a[1].count),
)

const filteredPosts = computed(() => {
  if (!activeTag.value)
    return posts.value
  return posts.value.filter(p => normalizeTags(p.tags).includes(activeTag.value))
})

function selectTag(tag: string) {
  const next = activeTag.value === tag ? '' : tag
  activeTag.value = next
  router.replace({ query: next ? { tag: next } : {} })
}
</script>

<template>
  <LtLayoutShell>
    <div class="lt-container">
      <header class="lt-page-banner lt-console-panel lt-crosshair">
        <div class="lt-page-banner__top">
          <span>SPECIMEN TAG MATRIX // 索引标签矩阵</span>
          <span>{{ String(sortedTags.length).padStart(2, '0') }} TAGS</span>
        </div>
        <h1 class="lt-page-banner__title lt-echo-title" data-echo="TAGS">
          TAGS
        </h1>
        <p class="lt-page-banner__sub">
          点击任意工程铭牌以按主题标签过滤归档文献。
        </p>
        <LtMissionStripe thickness="4px" />
      </header>

      <div class="lt-tag-matrix lt-paper-panel">
        <button
          type="button"
          class="lt-tag-plate"
          :class="{ 'is-active': !activeTag }"
          @click="selectTag('')"
        >
          <span>ALL // 全部</span>
          <span class="lt-tag-plate__count">{{ String(posts.length).padStart(2, '0') }}</span>
        </button>

        <button
          v-for="[tag, info] in sortedTags"
          :key="tag"
          type="button"
          class="lt-tag-plate"
          :class="{ 'is-active': activeTag === tag }"
          @click="selectTag(tag)"
        >
          <span>#{{ tag }}</span>
          <span class="lt-tag-plate__count">{{ String(info.count).padStart(2, '0') }}</span>
        </button>
      </div>

      <LtHazardRule
        :code="activeTag ? `FILTER // #${activeTag}` : 'ALL // RECORDS'"
        :label="activeTag ? `TAGGED: ${activeTag}` : 'ALL ARCHIVES'"
        :sublabel="`${filteredPosts.length} 篇匹配记录`"
      />

      <Transition name="lt-filter-swap" mode="out-in">
        <div
          :key="activeTag || 'all'"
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

.lt-tag-matrix {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  padding: 1.25rem;
}

.lt-tag-plate {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.42rem 0.75rem;
  background-color: var(--lt-bg-paper-alt);
  border: 1px solid var(--lt-border-hairline);
  color: var(--lt-text-primary);
  font-family: var(--lt-font-mono);
  font-size: 0.74rem;
  letter-spacing: 0.06em;
  cursor: pointer;
  transition: background-color 140ms var(--lt-ease-mech), color 140ms var(--lt-ease-mech), border-color 140ms var(--lt-ease-mech);
}

.lt-tag-plate:hover {
  border-color: var(--lt-accent-vermilion);
}

.lt-tag-plate.is-active {
  background-color: var(--lt-accent-vermilion);
  border-color: var(--lt-accent-vermilion);
  color: #f6f2e7;
}

.lt-tag-plate__count {
  font-size: 0.66rem;
  opacity: 0.8;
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
