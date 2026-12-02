<script setup lang="ts">
import { useFrontmatter, usePrevNext } from 'valaxy'
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import {
  formatIsoDate,
  normalizeCategory,
  normalizeTags,
  useIndexedPosts,
  useLightbox,
} from '../composables'

const frontmatter = useFrontmatter()
const route = useRoute()
const posts = useIndexedPosts()
const [prevPost, nextPost] = usePrevNext()
const { openLightbox } = useLightbox()

const proseRef = ref<HTMLElement | null>(null)
const wordCount = ref(0)
const readingMinutes = ref(1)

const currentIndexed = computed(() => posts.value.find(p => p.path === route.path))
const docCode = computed(() => currentIndexed.value?.docCode || 'DOC.00')
const category = computed(() => normalizeCategory(frontmatter.value.categories as any))
const tags = computed(() => normalizeTags(frontmatter.value.tags as any))
const coverSrc = computed(() => (frontmatter.value as Record<string, any>).cover as string | undefined)
const readingSummary = computed(() => {
  if (!wordCount.value)
    return 'EST. 1 MIN'
  return `${wordCount.value.toLocaleString()} 字 · ${readingMinutes.value} MIN`
})

function computeReadingStats() {
  if (!proseRef.value)
    return
  const mdEl = proseRef.value.querySelector('.markdown-body')
  const text = (mdEl?.textContent || '').trim()
  const cjk = (text.match(/[\u4E00-\u9FFF\u3400-\u4DBF]/g) || []).length
  const latin = (text.replace(/[\u4E00-\u9FFF\u3400-\u4DBF]/g, ' ').match(/[A-Za-z0-9_]+/g) || []).length
  const total = cjk + latin
  wordCount.value = total
  readingMinutes.value = Math.max(1, Math.ceil(cjk / 320 + latin / 220))
}

function openCoverLightbox() {
  if (!coverSrc.value)
    return
  openLightbox([{ src: coverSrc.value, alt: String(frontmatter.value.title || 'Cover Plate') }], 0)
}

function handleProseClick(e: MouseEvent) {
  const target = e.target as HTMLElement | null
  if (!target || !proseRef.value)
    return

  // Handle terminal code-block COPY button reliably
  const copyBtn = target.closest('button.copy') as HTMLButtonElement | null
  if (copyBtn) {
    const codeEl = copyBtn.parentElement?.querySelector('pre code')
    const text = codeEl?.textContent || ''
    if (text && navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => {
        copyBtn.classList.add('copied')
        window.setTimeout(() => copyBtn.classList.remove('copied'), 1800)
      }).catch(() => {})
    }
    return
  }

  if (target.tagName !== 'IMG')
    return
  const imgs = Array.from(proseRef.value.querySelectorAll('img'))
  const clickedIndex = imgs.indexOf(target as HTMLImageElement)
  if (clickedIndex >= 0) {
    openLightbox(
      imgs.map((img, i) => ({
        src: img.currentSrc || img.src,
        alt: img.alt || `FIGURE ${String(i + 1).padStart(2, '0')}`,
      })),
      clickedIndex,
    )
  }
}

let h2Observer: IntersectionObserver | null = null

function observeHeadingStrikes() {
  if (h2Observer) {
    h2Observer.disconnect()
    h2Observer = null
  }
  if (!proseRef.value || typeof window === 'undefined')
    return
  const headings = Array.from(proseRef.value.querySelectorAll('.markdown-body h2'))
  if (!headings.length)
    return

  if (!('IntersectionObserver' in window) || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    headings.forEach(h => h.classList.add('lt-h2-struck'))
    return
  }

  h2Observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('lt-h2-struck')
          h2Observer?.unobserve(entry.target)
        }
      }
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.1 },
  )
  headings.forEach(h => h2Observer!.observe(h))
}

function enhanceFigureCaptions() {
  if (!proseRef.value || typeof document === 'undefined')
    return
  const imgs = Array.from(proseRef.value.querySelectorAll('.markdown-body img')) as HTMLImageElement[]
  imgs.forEach((img, idx) => {
    if (img.dataset.ltFigWrapped === '1')
      return
    img.dataset.ltFigWrapped = '1'
    const figNum = `FIG.${String(idx + 1).padStart(2, '0')}`
    const captionText = (img.alt || 'OPTICAL SPECIMEN PLATE').trim()

    const figure = document.createElement('figure')
    figure.className = 'lt-fig-plate'

    const caption = document.createElement('figcaption')
    caption.className = 'lt-fig-caption'
    caption.innerHTML = `<span class="lt-fig-caption__num">${figNum}</span><span class="lt-fig-caption__text"></span><span class="lt-fig-caption__hint">CLICK TO INSPECT</span>`
    const textSpan = caption.querySelector('.lt-fig-caption__text')
    if (textSpan)
      textSpan.textContent = captionText

    const parent = img.parentElement
    if (parent) {
      // Avoid invalid <p><figure>...</figure></p> nesting when Markdown wraps standalone images in <p>
      if (parent.tagName === 'P' && parent.childNodes.length === 1 && parent.parentElement) {
        parent.parentElement.replaceChild(figure, parent)
      }
      else {
        parent.insertBefore(figure, img)
      }
      figure.appendChild(img)
      figure.appendChild(caption)
    }
  })
}

onMounted(() => {
  computeReadingStats()
  observeHeadingStrikes()
  enhanceFigureCaptions()
})

onUnmounted(() => {
  h2Observer?.disconnect()
  h2Observer = null
})

watch(() => route.path, async () => {
  await nextTick()
  computeReadingStats()
  observeHeadingStrikes()
  enhanceFigureCaptions()
})
</script>

<template>
  <LtLayoutShell>
    <div class="lt-container">
      <!-- Swiss Archival Document Header -->
      <header class="lt-post-head lt-paper-panel lt-crosshair">
        <LtMissionStripe thickness="4px" class="lt-stripe-animate" />

        <div class="lt-post-head__inner">
          <div class="lt-post-head__top">
            <RouterLink to="/" class="lt-post-head__back">
              ← RETURN // 返回终端
            </RouterLink>
            <span class="lt-post-head__code">{{ docCode }} // ARCHIVAL RECORD</span>
          </div>

          <h1 class="lt-post-head__title">
            {{ frontmatter.title }}
          </h1>

          <p v-if="frontmatter.subtitle || frontmatter.description" class="lt-post-head__sub">
            {{ frontmatter.subtitle || frontmatter.description }}
          </p>
        </div>

        <!-- Optional Film-Frame Cover Plate -->
        <div v-if="coverSrc" class="lt-post-head__cover" @click="openCoverLightbox">
          <img :src="coverSrc" :alt="String(frontmatter.title || 'Cover')">
          <span class="lt-post-head__cover-hint">OPTICAL PLATE // CLICK TO INSPECT</span>
        </div>

        <!-- Pitch-Black Bilingual Specimen Metadata Bar -->
        <div class="lt-specimen-bar lt-post-head__specimen">
          <div class="lt-specimen-cell">
            <span class="lt-specimen-label">PUBLISHED | 发布日期</span>
            <span class="lt-specimen-value">{{ formatIsoDate(frontmatter.date) }}</span>
          </div>
          <div class="lt-specimen-cell">
            <span class="lt-specimen-label">SECTOR | 档案分区</span>
            <span class="lt-specimen-value">{{ category }}</span>
          </div>
          <div class="lt-specimen-cell">
            <span class="lt-specimen-label">TAGS | 检索标签</span>
            <span class="lt-specimen-value">{{ tags.length ? tags.join(' / ') : 'UNINDEXED' }}</span>
          </div>
          <div class="lt-specimen-cell">
            <span class="lt-specimen-label">READING | 预计阅读</span>
            <span class="lt-specimen-value">{{ readingSummary }}</span>
          </div>
        </div>
      </header>

      <!-- Dual-Column Reader Body + Sticky Telemetry TOC -->
      <div class="lt-post-grid">
        <div class="lt-post-main">
          <!-- Collapsible Mobile Telemetry TOC (< 1024px) -->
          <LtMobileToc />

          <article
            ref="proseRef"
            class="lt-post-body lt-paper-panel lt-crosshair"
            @click="handleProseClick"
          >
            <div class="lt-prose markdown-body">
              <RouterView />
            </div>

            <!-- Swiss Archival Citation & Copy Permalink Card -->
            <LtPostCitation :doc-code="docCode" />

            <!-- Tag Engineering Stickers -->
            <div v-if="tags.length" class="lt-post-tags">
              <span class="lt-post-tags__label">INDEX TAGS //</span>
              <RouterLink
                v-for="tag in tags"
                :key="tag"
                :to="`/tags/?tag=${encodeURIComponent(tag)}`"
                class="lt-tag-sticker"
              >
                #{{ tag }}
              </RouterLink>
            </div>
          </article>

          <!-- Prev / Next Mission Logs -->
          <nav v-if="prevPost || nextPost" class="lt-prev-next" aria-label="Adjacent Posts">
            <RouterLink
              v-if="prevPost"
              :to="prevPost.path || '/'"
              class="lt-prev-next__card lt-paper-panel"
            >
              <span class="lt-prev-next__k">&lt;&lt; PREV LOG // 上一篇</span>
              <span class="lt-prev-next__v">{{ prevPost.title }}</span>
            </RouterLink>
            <div v-else />

            <RouterLink
              v-if="nextPost"
              :to="nextPost.path || '/'"
              class="lt-prev-next__card lt-prev-next__card--next lt-paper-panel"
            >
              <span class="lt-prev-next__k">NEXT LOG // 下一篇 &gt;&gt;</span>
              <span class="lt-prev-next__v">{{ nextPost.title }}</span>
            </RouterLink>
          </nav>

          <!-- Communications Log Comment Slot -->
          <LtCommentPanel />
        </div>

        <div class="lt-post-aside">
          <LtTocTelemetry />
        </div>
      </div>
    </div>
  </LtLayoutShell>
</template>

<style scoped>
.lt-post-head {
  margin-bottom: 1.5rem;
  overflow: hidden;
  border-color: var(--lt-border-strong);
}

.lt-post-head__inner {
  padding: 1.35rem 1.6rem 1.5rem;
}

.lt-post-head__top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 1rem;
  font-family: var(--lt-font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.12em;
}

.lt-post-head__back {
  color: var(--lt-text-muted);
  transition: color 140ms var(--lt-ease-mech);
}

.lt-post-head__back:hover {
  color: var(--lt-accent-vermilion);
}

.lt-post-head__code {
  color: var(--lt-accent-vermilion);
  font-weight: 700;
}

.lt-post-head__title {
  margin: 0;
  font-family: var(--lt-font-display);
  font-size: clamp(1.7rem, 3.6vw, 2.65rem);
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.02em;
}

.lt-post-head__sub {
  margin: 0.7rem 0 0;
  font-size: 0.98rem;
  color: var(--lt-text-secondary);
  max-width: 68ch;
}

.lt-post-head__cover {
  position: relative;
  max-height: 360px;
  overflow: hidden;
  border-top: 1px solid var(--lt-border-strong);
  background-color: #0e1116;
  cursor: zoom-in;
}

.lt-post-head__cover img {
  width: 100%;
  max-height: 360px;
  object-fit: cover;
}

.lt-post-head__cover-hint {
  position: absolute;
  right: 12px;
  bottom: 12px;
  padding: 0.24rem 0.55rem;
  background-color: rgba(14, 17, 22, 0.85);
  color: #ece5d6;
  border: 1px solid rgba(236, 229, 214, 0.35);
  font-family: var(--lt-font-mono);
  font-size: 0.62rem;
  letter-spacing: 0.12em;
}

.lt-post-head__specimen {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

@media (min-width: 768px) {
  .lt-post-head__specimen {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.lt-post-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.5rem;
}

@media (min-width: 1024px) {
  .lt-post-grid {
    grid-template-columns: minmax(0, 1fr) 280px;
    align-items: stretch;
  }
}

.lt-post-body {
  padding: 1.75rem 1.5rem;
}

@media (min-width: 768px) {
  .lt-post-body {
    padding: 2.25rem 2.4rem;
  }
}

.lt-post-aside {
  display: none;
}

@media (min-width: 1024px) {
  .lt-post-aside {
    display: block;
  }
}

.lt-post-tags {
  margin-top: 2.25rem;
  padding-top: 1.15rem;
  border-top: 1px solid var(--lt-border-hairline);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}

.lt-post-tags__label {
  font-family: var(--lt-font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.1em;
  color: var(--lt-text-muted);
}

.lt-tag-sticker {
  font-family: var(--lt-font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.06em;
  padding: 0.2rem 0.55rem;
  border: 1px solid var(--lt-border-strong);
  background-color: var(--lt-bg-paper-alt);
  color: var(--lt-text-primary);
  transition: background-color 140ms var(--lt-ease-mech), color 140ms var(--lt-ease-mech);
}

.lt-tag-sticker:hover {
  background-color: var(--lt-accent-vermilion);
  border-color: var(--lt-accent-vermilion);
  color: #f6f2e7;
}

.lt-prev-next {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
  margin-top: 1.5rem;
}

@media (min-width: 640px) {
  .lt-prev-next {
    grid-template-columns: 1fr 1fr;
  }
}

.lt-prev-next__card {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  padding: 1rem 1.15rem;
}

.lt-prev-next__card:hover {
  border-color: var(--lt-accent-vermilion);
}

.lt-prev-next__card--next {
  text-align: right;
}

.lt-prev-next__k {
  font-family: var(--lt-font-mono);
  font-size: 0.64rem;
  letter-spacing: 0.1em;
  color: var(--lt-accent-vermilion);
}

.lt-prev-next__v {
  font-family: var(--lt-font-display);
  font-size: 0.98rem;
  font-weight: 700;
}
</style>
