<script setup lang="ts">
const props = defineProps<{
  curPage: number
  totalPages: number
}>()

const emit = defineEmits<{
  (e: 'change', page: number): void
}>()

function go(page: number) {
  if (page < 1 || page > props.totalPages || page === props.curPage)
    return
  emit('change', page)
  if (typeof window !== 'undefined')
    window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <nav v-if="totalPages > 1" class="lt-pagination" aria-label="Pagination">
    <button
      type="button"
      class="lt-mech-btn"
      :disabled="curPage <= 1"
      @click="go(curPage - 1)"
    >
      &lt;&lt; PREV
    </button>

    <div class="lt-pagination__pages">
      <button
        v-for="p in totalPages"
        :key="p"
        type="button"
        class="lt-pagination__num"
        :class="{ 'is-active': p === curPage }"
        @click="go(p)"
      >
        {{ String(p).padStart(2, '0') }}
      </button>
    </div>

    <button
      type="button"
      class="lt-mech-btn"
      :disabled="curPage >= totalPages"
      @click="go(curPage + 1)"
    >
      NEXT &gt;&gt;
    </button>
  </nav>
</template>

<style scoped>
.lt-pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-top: 2rem;
  padding-top: 1.25rem;
  border-top: 1px solid var(--lt-border-strong);
}

.lt-pagination button:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.lt-pagination__pages {
  display: flex;
  gap: 0.35rem;
}

.lt-pagination__num {
  width: 34px;
  height: 32px;
  background: var(--lt-bg-paper);
  border: 1px solid var(--lt-border-hairline);
  color: var(--lt-text-primary);
  font-family: var(--lt-font-mono);
  font-size: 0.72rem;
  font-weight: 700;
  cursor: pointer;
}

.lt-pagination__num.is-active {
  background-color: var(--lt-accent-vermilion);
  border-color: var(--lt-accent-vermilion);
  color: #f6f2e7;
}
</style>
