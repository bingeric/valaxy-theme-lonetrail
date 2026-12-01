<script setup lang="ts">
import { computed } from 'vue'
import type { IndexedPost } from '../composables'
import { formatIsoDate, normalizeCategory, normalizeTags } from '../composables'

const props = withDefaults(defineProps<{
  post: IndexedPost
  variant?: 'archival' | 'telemetry'
}>(), {
  variant: 'archival',
})

const category = computed(() => normalizeCategory(props.post.categories))
const tags = computed(() => normalizeTags(props.post.tags))
const plainExcerpt = computed(() => {
  const raw = props.post.excerpt || props.post.description || ''
  return String(raw).replace(/<[^>]+>/g, '').trim()
})
const coverSrc = computed(() => (props.post as Record<string, any>).cover as string | undefined)
</script>

<template>
  <article
    class="lt-post-card lt-crosshair"
    :class="[
      props.variant === 'telemetry' ? 'lt-console-panel lt-post-card--telemetry' : 'lt-paper-panel lt-post-card--archival',
    ]"
  >
    <!-- Hover Vermilion Left Rail -->
    <span class="lt-post-card__rail" aria-hidden="true" />

    <!-- Oversized Watermark Numeral (Video 1 & 4) -->
    <span class="lt-post-card__ghost" aria-hidden="true">{{ post.indexNum }}</span>

    <RouterLink :to="post.path || '/'" class="lt-post-card__link">
      <!-- Optional Film-Frame Cover Image with Optical Viewfinder Focus Brackets -->
      <div v-if="coverSrc" class="lt-post-card__cover">
        <img :src="coverSrc" :alt="String(post.title || 'Cover')" loading="lazy">
        <span class="lt-vf lt-vf--tl" aria-hidden="true" />
        <span class="lt-vf lt-vf--tr" aria-hidden="true" />
        <span class="lt-vf lt-vf--bl" aria-hidden="true" />
        <span class="lt-vf lt-vf--br" aria-hidden="true" />
        <span class="lt-post-card__cover-tag">PLATE // {{ post.docCode }}</span>
      </div>

      <div class="lt-post-card__body">
        <div class="lt-post-card__eyebrow">
          <span class="lt-post-card__doc">{{ post.docCode }}</span>
          <span v-if="post.top" class="lt-post-card__pinned">PRIORITY // 置顶</span>
          <span v-else class="lt-post-card__sector">{{ category }}</span>
        </div>

        <h3 class="lt-post-card__title">
          {{ post.title }}
        </h3>

        <p v-if="plainExcerpt" class="lt-post-card__excerpt">
          {{ plainExcerpt }}
        </p>

        <div v-if="tags.length" class="lt-post-card__tags">
          <span v-for="tag in tags.slice(0, 4)" :key="tag" class="lt-post-card__tag">
            #{{ tag }}
          </span>
        </div>
      </div>

      <!-- Signature Video 1 Pitch-Black Bilingual Specimen Metadata Bar -->
      <div class="lt-specimen-bar lt-post-card__specimen">
        <div class="lt-specimen-cell">
          <span class="lt-specimen-label">DATE | 发布</span>
          <span class="lt-specimen-value">{{ formatIsoDate(post.date) }}</span>
        </div>
        <div class="lt-specimen-cell">
          <span class="lt-specimen-label">SECTOR | 分类</span>
          <span class="lt-specimen-value">{{ category }}</span>
        </div>
        <div class="lt-specimen-cell">
          <span class="lt-specimen-label">ACCESS | 索引</span>
          <span class="lt-specimen-value lt-post-card__read-cue">
            <span>OPEN</span>
            <span class="lt-post-card__arrow">→</span>
          </span>
        </div>
      </div>
    </RouterLink>
  </article>
</template>

<style scoped>
.lt-post-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  transition: border-color 180ms var(--lt-ease-mech), transform 180ms var(--lt-ease-mech);
}

.lt-post-card:hover {
  border-color: var(--lt-accent-vermilion);
  transform: translateY(-2px);
}

.lt-post-card__rail {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 4px;
  background-color: var(--lt-accent-vermilion);
  transform: scaleY(0);
  transform-origin: top;
  transition: transform 200ms var(--lt-ease-mech);
  z-index: 4;
}

.lt-post-card:hover .lt-post-card__rail {
  transform: scaleY(1);
}

.lt-post-card__ghost {
  position: absolute;
  top: 10px;
  right: 16px;
  font-family: var(--lt-font-display);
  font-size: 4.4rem;
  font-weight: 700;
  line-height: 0.85;
  letter-spacing: -0.05em;
  color: var(--lt-watermark);
  pointer-events: none;
  user-select: none;
  z-index: 1;
}

.lt-post-card--telemetry .lt-post-card__ghost {
  color: rgba(236, 229, 214, 0.06);
}

.lt-post-card__link {
  display: flex;
  flex-direction: column;
  flex: 1;
  position: relative;
  z-index: 2;
}

.lt-post-card__cover {
  position: relative;
  height: 196px;
  overflow: hidden;
  border-bottom: 1px solid var(--lt-border-strong);
  background-color: #0e1116;
}

.lt-post-card__cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 320ms var(--lt-ease-mech);
}

.lt-post-card:hover .lt-post-card__cover img {
  transform: scale(1.035);
}

/* Optical Viewfinder Corner Brackets (lock-on contraction on hover) */
.lt-vf {
  position: absolute;
  width: 14px;
  height: 14px;
  border-color: rgba(236, 229, 214, 0.55);
  border-style: solid;
  border-width: 0;
  pointer-events: none;
  z-index: 3;
  transition: transform 220ms var(--lt-ease-mech), border-color 180ms var(--lt-ease-mech), opacity 180ms var(--lt-ease-mech);
  opacity: 0.45;
}

.lt-vf--tl {
  top: 10px;
  left: 10px;
  border-top-width: 2px;
  border-left-width: 2px;
}

.lt-vf--tr {
  top: 10px;
  right: 10px;
  border-top-width: 2px;
  border-right-width: 2px;
}

.lt-vf--bl {
  bottom: 10px;
  left: 10px;
  border-bottom-width: 2px;
  border-left-width: 2px;
}

.lt-vf--br {
  bottom: 10px;
  right: 10px;
  border-bottom-width: 2px;
  border-right-width: 2px;
}

.lt-post-card:hover .lt-vf {
  border-color: var(--lt-accent-vermilion);
  opacity: 1;
}

.lt-post-card:hover .lt-vf--tl {
  transform: translate(5px, 5px);
}

.lt-post-card:hover .lt-vf--tr {
  transform: translate(-5px, 5px);
}

.lt-post-card:hover .lt-vf--bl {
  transform: translate(5px, -5px);
}

.lt-post-card:hover .lt-vf--br {
  transform: translate(-5px, -5px);
}

.lt-post-card__cover-tag {
  position: absolute;
  top: 10px;
  right: 10px;
  padding: 0.2rem 0.5rem;
  background-color: rgba(14, 17, 22, 0.88);
  color: #ece5d6;
  border: 1px solid rgba(236, 229, 214, 0.35);
  font-family: var(--lt-font-mono);
  font-size: 0.62rem;
  letter-spacing: 0.12em;
}

.lt-post-card__body {
  padding: 1.25rem 1.35rem 1.15rem;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.lt-post-card__eyebrow {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  font-family: var(--lt-font-mono);
  font-size: 0.66rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  margin-bottom: 0.65rem;
}

.lt-post-card__doc {
  color: var(--lt-accent-vermilion);
  font-weight: 700;
}

.lt-post-card__pinned {
  padding: 0.12rem 0.45rem;
  background-color: var(--lt-accent-vermilion);
  color: #f6f2e7;
  font-weight: 700;
}

.lt-post-card__sector {
  color: var(--lt-text-muted);
}

.lt-post-card--telemetry .lt-post-card__sector {
  color: var(--lt-text-on-console-muted);
}

.lt-post-card__title {
  margin: 0;
  font-family: var(--lt-font-display);
  font-size: 1.3rem;
  font-weight: 700;
  line-height: 1.35;
  letter-spacing: -0.01em;
}

.lt-post-card--telemetry .lt-post-card__title {
  color: var(--lt-text-on-console);
}

.lt-post-card__excerpt {
  margin: 0.65rem 0 0;
  font-size: 0.88rem;
  line-height: 1.65;
  color: var(--lt-text-secondary);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.lt-post-card--telemetry .lt-post-card__excerpt {
  color: var(--lt-text-on-console-muted);
}

.lt-post-card__tags {
  margin-top: auto;
  padding-top: 0.9rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.lt-post-card__tag {
  font-family: var(--lt-font-mono);
  font-size: 0.64rem;
  letter-spacing: 0.06em;
  padding: 0.14rem 0.45rem;
  border: 1px solid var(--lt-border-hairline);
  color: var(--lt-text-muted);
}

.lt-post-card--telemetry .lt-post-card__tag {
  border-color: rgba(236, 229, 214, 0.22);
  color: var(--lt-text-on-console-muted);
}

.lt-post-card__specimen {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.lt-post-card__read-cue {
  display: inline-flex !important;
  align-items: center;
  gap: 0.32rem;
  color: var(--lt-accent-amber);
  font-weight: 700;
}

.lt-post-card__arrow {
  display: inline-block;
  transition: transform 200ms var(--lt-ease-mech);
}

.lt-post-card:hover .lt-post-card__read-cue {
  color: var(--lt-accent-vermilion);
}

.lt-post-card:hover .lt-post-card__arrow {
  transform: translateX(5px);
}
</style>
