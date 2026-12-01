<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  formatIsoDate,
  normalizeCategory,
  normalizeTags,
  useIndexedPosts,
  useLoneTrailConfig,
  useSearchModal,
} from '../composables'

const config = useLoneTrailConfig()
const { isSearchOpen, closeSearch } = useSearchModal()
const posts = useIndexedPosts()
const router = useRouter()

const query = ref('')
const activeIdx = ref(0)
const inputEl = ref<HTMLInputElement | null>(null)

function getPlainExcerpt(post: any): string {
  const raw = post.excerpt || post.description || ''
  return String(raw).replace(/<[^>]+>/g, '').trim()
}

const results = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q)
    return posts.value.slice(0, 8)

  return posts.value.filter((post) => {
    const title = String(post.title || '').toLowerCase()
    const excerpt = getPlainExcerpt(post).toLowerCase()
    const cat = normalizeCategory(post.categories).toLowerCase()
    const tags = normalizeTags(post.tags).join(' ').toLowerCase()
    return title.includes(q) || excerpt.includes(q) || cat.includes(q) || tags.includes(q) || post.docCode.toLowerCase().includes(q)
  })
})

function splitHighlight(text: string, qRaw: string): Array<{ text: string; hit: boolean }> {
  const q = qRaw.trim()
  if (!q)
    return [{ text, hit: false }]
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'))
  return parts.filter(Boolean).map(part => ({
    text: part,
    hit: part.toLowerCase() === q.toLowerCase(),
  }))
}

watch(isSearchOpen, async (open) => {
  if (open) {
    query.value = ''
    activeIdx.value = 0
    await nextTick()
    inputEl.value?.focus()
  }
})

watch(query, () => {
  activeIdx.value = 0
})

function handleKeydown(e: KeyboardEvent) {
  if (!results.value.length)
    return
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    activeIdx.value = (activeIdx.value + 1) % results.value.length
  }
  else if (e.key === 'ArrowUp') {
    e.preventDefault()
    activeIdx.value = (activeIdx.value - 1 + results.value.length) % results.value.length
  }
  else if (e.key === 'Enter') {
    e.preventDefault()
    const target = results.value[activeIdx.value]
    if (target?.path)
      selectPost(target.path)
  }
  else if (e.key === 'Escape') {
    closeSearch()
  }
}

function selectPost(path: string) {
  closeSearch()
  router.push(path)
}
</script>

<template>
  <Teleport to="body">
    <Transition name="lt-fade">
      <div
        v-if="isSearchOpen"
        class="lt-search-backdrop"
        role="dialog"
        aria-modal="true"
        aria-label="Terminal Archive Search"
        @click.self="closeSearch"
      >
        <div class="lt-search-chassis">
          <LtMissionStripe thickness="4px" />

          <div class="lt-search-top">
            <span class="lt-search-top__title">TERMINAL QUERY // 档案检索终端</span>
            <button type="button" class="lt-search-close" @click="closeSearch">
              ESC // CLOSE
            </button>
          </div>

          <div class="lt-search-input-wrap">
            <span class="lt-search-prompt">&gt;_</span>
            <input
              ref="inputEl"
              v-model="query"
              type="text"
              class="lt-search-input"
              :placeholder="config.search.placeholder"
              @keydown="handleKeydown"
            >
            <span class="lt-search-count">
              {{ String(results.length).padStart(2, '0') }} MATCH
            </span>
          </div>

          <div class="lt-search-results">
            <div v-if="!results.length" class="lt-search-empty">
              NO RECORD FOUND FOR "{{ query }}" // 无匹配档案记录
            </div>

            <button
              v-for="(post, idx) in results"
              :key="post.path"
              type="button"
              class="lt-search-item"
              :class="{ 'is-active': idx === activeIdx }"
              @mouseenter="activeIdx = idx"
              @click="selectPost(post.path || '/')"
            >
              <div class="lt-search-item__head">
                <span class="lt-search-item__code">{{ post.docCode }}</span>
                <span class="lt-search-item__title">
                  <template v-for="(seg, sIdx) in splitHighlight(String(post.title || ''), query)" :key="sIdx">
                    <mark v-if="seg.hit" class="lt-search-mark">{{ seg.text }}</mark>
                    <template v-else>{{ seg.text }}</template>
                  </template>
                </span>
              </div>

              <p v-if="getPlainExcerpt(post)" class="lt-search-item__excerpt">
                <template v-for="(seg, sIdx) in splitHighlight(getPlainExcerpt(post).slice(0, 96), query)" :key="sIdx">
                  <mark v-if="seg.hit" class="lt-search-mark">{{ seg.text }}</mark>
                  <template v-else>{{ seg.text }}</template>
                </template>
              </p>

              <div class="lt-search-item__meta">
                <span>{{ formatIsoDate(post.date) }}</span>
                <span>SECTOR: {{ normalizeCategory(post.categories) }}</span>
                <span v-if="normalizeTags(post.tags).length">
                  #{{ normalizeTags(post.tags).slice(0, 3).join(' #') }}
                </span>
              </div>
            </button>
          </div>

          <div class="lt-search-foot">
            <span>↑↓ SELECT</span>
            <span>ENTER OPEN</span>
            <span>ESC DISMISS</span>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.lt-search-backdrop {
  position: fixed;
  inset: 0;
  z-index: 200;
  background-color: rgba(10, 12, 16, 0.72);
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 10vh 1rem 2rem;
}

.lt-search-chassis {
  width: 100%;
  max-width: 680px;
  background-color: var(--lt-bg-paper);
  border: 1px solid var(--lt-border-strong);
  color: var(--lt-text-primary);
  overflow: hidden;
}

.lt-search-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.6rem 1rem;
  background-color: var(--lt-specimen-bg);
  color: var(--lt-specimen-text);
  font-family: var(--lt-font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.12em;
}

.lt-search-close {
  background: transparent;
  border: 1px solid rgba(236, 229, 214, 0.3);
  color: var(--lt-specimen-text);
  font-family: var(--lt-font-mono);
  font-size: 0.64rem;
  letter-spacing: 0.1em;
  padding: 0.2rem 0.5rem;
  cursor: pointer;
}

.lt-search-close:hover {
  background-color: var(--lt-accent-vermilion);
  border-color: var(--lt-accent-vermilion);
}

.lt-search-input-wrap {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0.9rem 1rem;
  border-bottom: 1px solid var(--lt-border-strong);
  background-color: var(--lt-bg-paper);
}

.lt-search-prompt {
  font-family: var(--lt-font-mono);
  font-weight: 700;
  color: var(--lt-accent-vermilion);
}

.lt-search-input {
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  color: var(--lt-text-primary);
  font-family: var(--lt-font-mono);
  font-size: 0.9rem;
}

.lt-search-count {
  font-family: var(--lt-font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.1em;
  color: var(--lt-text-muted);
}

.lt-search-results {
  max-height: 52vh;
  overflow-y: auto;
}

.lt-search-empty {
  padding: 2rem 1rem;
  text-align: center;
  font-family: var(--lt-font-mono);
  font-size: 0.78rem;
  color: var(--lt-text-muted);
}

.lt-search-item {
  width: 100%;
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 0.32rem;
  padding: 0.85rem 1rem;
  background: transparent;
  border: none;
  border-bottom: 1px solid var(--lt-border-hairline);
  border-left: 3px solid transparent;
  cursor: pointer;
  color: var(--lt-text-primary);
  transition: background-color 140ms var(--lt-ease-mech), border-color 140ms var(--lt-ease-mech);
}

.lt-search-item.is-active {
  background-color: var(--lt-bg-paper-alt);
  border-left-color: var(--lt-accent-vermilion);
}

.lt-search-item__head {
  display: flex;
  align-items: baseline;
  gap: 0.65rem;
}

.lt-search-item__code {
  font-family: var(--lt-font-mono);
  font-size: 0.72rem;
  color: var(--lt-accent-vermilion);
  font-weight: 700;
  flex-shrink: 0;
}

.lt-search-item__title {
  font-family: var(--lt-font-display);
  font-weight: 600;
  font-size: 0.98rem;
}

.lt-search-item__excerpt {
  margin: 0;
  font-size: 0.78rem;
  line-height: 1.5;
  color: var(--lt-text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.lt-search-mark {
  background-color: var(--lt-accent-vermilion);
  color: #f6f2e7;
  padding: 0 2px;
}

.lt-search-item__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.9rem;
  font-family: var(--lt-font-mono);
  font-size: 0.66rem;
  letter-spacing: 0.06em;
  color: var(--lt-text-muted);
}

.lt-search-foot {
  display: flex;
  gap: 1.25rem;
  padding: 0.5rem 1rem;
  background-color: var(--lt-bg-paper-alt);
  border-top: 1px solid var(--lt-border-hairline);
  font-family: var(--lt-font-mono);
  font-size: 0.64rem;
  letter-spacing: 0.1em;
  color: var(--lt-text-muted);
}

.lt-fade-enter-active,
.lt-fade-leave-active {
  transition: opacity 160ms var(--lt-ease-mech);
}

.lt-fade-enter-from,
.lt-fade-leave-to {
  opacity: 0;
}
</style>
