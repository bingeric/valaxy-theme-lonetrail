<script setup lang="ts">
import { useCategories, useSiteConfig, useTags } from 'valaxy'
import { computed } from 'vue'
import {
  formatDocIndex,
  useIndexedPosts,
  useLoneTrailConfig,
  useOdometerNumber,
  useSearchModal,
  useTerminalDecode,
} from '../composables'

const siteConfig = useSiteConfig()
const config = useLoneTrailConfig()
const posts = useIndexedPosts()
const tagsMap = useTags()
const categoriesTree = useCategories()
const { openSearch } = useSearchModal()

const animatedPostCount = useOdometerNumber(() => posts.value.length, 620)
const animatedTagCount = useOdometerNumber(() => tagsMap.value.size, 680)
const animatedCategoryCount = useOdometerNumber(() => categoriesTree.value.children.size, 560)

const postCount = computed(() => formatDocIndex(animatedPostCount.value))
const tagCount = computed(() => formatDocIndex(animatedTagCount.value))
const categoryCount = computed(() => formatDocIndex(animatedCategoryCount.value))

const { displayText: decodedTitle } = useTerminalDecode(
  () => config.value.hero.title || siteConfig.value.title || 'LONE TRAIL',
  () => config.value.terminalBootAnimation !== false,
)

const { displayText: decodedStatus } = useTerminalDecode(
  () => config.value.hero.statusLabel || 'ORBITAL LINK NOMINAL',
  () => config.value.terminalBootAnimation !== false,
)

const authorInitials = computed(() => {
  const name = siteConfig.value.author?.name || 'OP'
  return name.slice(0, 2).toUpperCase()
})

const socials = computed(() => (siteConfig.value.social || []).slice(0, 4))
</script>

<template>
  <section class="lt-bento" aria-label="Mission Control Hero">
    <!-- LEFT 4 COLS: Dark Console Operator Profile Card (Video 4 Orbital LV Ring) -->
    <div class="lt-bento__operator lt-console-panel lt-crosshair lt-stagger" style="--lt-stagger-index: 0">
      <div class="lt-bento__op-top">
        <span class="lt-bento__tag">OPERATOR // 档案持有者</span>
        <span class="lt-bento__badge">{{ config.mission.badge || 'LV.120' }}</span>
      </div>

      <div class="lt-bento__op-core">
        <div class="lt-orbital-avatar">
          <svg class="lt-orbital-avatar__ring lt-spin-orbit" viewBox="0 0 120 120" fill="none" aria-hidden="true">
            <circle cx="60" cy="60" r="56" stroke="rgba(236, 229, 214, 0.32)" stroke-width="1" stroke-dasharray="6 5" />
            <circle cx="60" cy="60" r="48" stroke="var(--lt-accent-amber)" stroke-width="1.2" stroke-dasharray="28 16" />
            <circle cx="116" cy="60" r="3" fill="var(--lt-accent-vermilion)" />
          </svg>
          <img
            v-if="siteConfig.author?.avatar"
            :src="siteConfig.author.avatar"
            :alt="siteConfig.author?.name || 'Author'"
            class="lt-orbital-avatar__img"
          >
          <div v-else class="lt-orbital-avatar__fallback">
            {{ authorInitials }}
          </div>
        </div>

        <div class="lt-bento__op-info">
          <h2 class="lt-bento__op-name">
            {{ siteConfig.author?.name || siteConfig.title }}
          </h2>
          <p class="lt-bento__op-intro">
            {{ siteConfig.author?.intro || siteConfig.description || 'Explorations in visual systems, engineering, and retro-futurism.' }}
          </p>
        </div>
      </div>

      <div class="lt-bento__op-links">
        <a
          v-for="item in socials"
          :key="item.name"
          :href="item.link"
          target="_blank"
          rel="noopener noreferrer"
          class="lt-op-chip"
        >
          <span class="lt-diamond" />
          <span>{{ item.name }}</span>
        </a>
        <RouterLink v-if="!socials.length" to="/about/" class="lt-op-chip">
          <span class="lt-diamond" />
          <span>DOSSIER // 关于</span>
        </RouterLink>
        <RouterLink to="/links/" class="lt-op-chip">
          <span class="lt-diamond" />
          <span>LINKS // 通联</span>
        </RouterLink>
        <a
          v-if="config.footer.rssUrl"
          :href="config.footer.rssUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="lt-op-chip"
        >
          <span class="lt-diamond" />
          <span>RSS // 订阅</span>
        </a>
      </div>

      <LtMissionStripe thickness="4px" class="lt-bento__op-stripe lt-stripe-animate" />
    </div>

    <!-- CENTER 5 COLS: Warm Ivory Archival Announcement Sheet (Video 1 & 3 & 4) -->
    <div class="lt-bento__manifesto lt-paper-panel lt-crosshair lt-stagger" style="--lt-stagger-index: 1">
      <div class="lt-bento__watermark" aria-hidden="true">
        {{ config.hero.watermark || 'AD ASTRA' }}
      </div>

      <div class="lt-bento__man-head">
        <span class="lt-bento__eyebrow">{{ config.hero.eyebrow }}</span>
        <span class="lt-bento__issue">SPECIMEN // 01</span>
      </div>

      <div class="lt-bento__man-body">
        <h1
          class="lt-bento__title lt-echo-title"
          :data-echo="config.hero.title || siteConfig.title || 'LONE TRAIL'"
        >
          {{ decodedTitle }}
        </h1>
        <p class="lt-bento__subtitle">
          {{ config.hero.subtitle || siteConfig.subtitle }}
        </p>
        <p class="lt-bento__desc">
          {{ config.hero.announcement || siteConfig.description }}
        </p>
      </div>

      <div class="lt-bento__actions">
        <RouterLink to="/archives/" class="lt-mech-btn lt-mech-btn--accent">
          <span>ARCHIVES // 浏览档案</span>
          <span>→</span>
        </RouterLink>
        <button
          v-if="config.search.enabled !== false"
          type="button"
          class="lt-mech-btn"
          @click="openSearch"
        >
          <span>QUERY TERMINAL [CTRL+K]</span>
        </button>
      </div>
    </div>

    <!-- RIGHT 3 COLS: Dark Telemetry Readout Card (Video 4 Oversized Vermilion Numeral + Dot Matrix) -->
    <div class="lt-bento__telemetry lt-console-panel lt-crosshair lt-stagger" style="--lt-stagger-index: 2">
      <div class="lt-bento__tel-status">
        <span class="lt-bento__led lt-led-blink" />
        <span>{{ decodedStatus }}</span>
      </div>

      <div class="lt-bento__counter-wrap">
        <div class="lt-bento__dot-disc lt-dot-matrix" aria-hidden="true" />
        <div class="lt-bento__big-num">
          {{ postCount }}
        </div>
        <div class="lt-bento__big-unit">
          <span>ARCHIVED LOGS</span>
          <span>已收录档案篇数</span>
        </div>
      </div>

      <div class="lt-bento__metrics">
        <RouterLink to="/categories/" class="lt-metric-cell">
          <span class="lt-metric-cell__k">SECTORS // 分区</span>
          <span class="lt-metric-cell__v">{{ categoryCount }}</span>
        </RouterLink>
        <RouterLink to="/tags/" class="lt-metric-cell">
          <span class="lt-metric-cell__k">TAGS // 标签</span>
          <span class="lt-metric-cell__v">{{ tagCount }}</span>
        </RouterLink>
      </div>

      <div class="lt-bento__coords">
        <span>COORD // {{ config.mission.coordinates || '38.89°N 77.03°W' }}</span>
        <span>SYS.OK</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.lt-bento {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
}

@media (min-width: 1024px) {
  .lt-bento {
    grid-template-columns: 4fr 5fr 3fr;
    align-items: stretch;
  }
}

/* Operator Card */
.lt-bento__operator {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  overflow: hidden;
}

.lt-bento__op-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem 1rem 0.55rem;
  border-bottom: 1px solid rgba(236, 229, 214, 0.14);
  font-family: var(--lt-font-mono);
  font-size: 0.65rem;
  letter-spacing: 0.12em;
  color: var(--lt-text-on-console-muted);
}

.lt-bento__badge {
  padding: 0.14rem 0.45rem;
  border: 1px solid var(--lt-accent-amber);
  color: var(--lt-accent-amber);
  font-weight: 700;
}

.lt-bento__op-core {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.25rem 1.1rem;
}

.lt-orbital-avatar {
  position: relative;
  width: 86px;
  height: 86px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.lt-orbital-avatar__ring {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.lt-orbital-avatar__img,
.lt-orbital-avatar__fallback {
  width: 62px;
  height: 62px;
  border-radius: 50%;
  object-fit: cover;
  border: 1.5px solid rgba(236, 229, 214, 0.75);
}

.lt-orbital-avatar__fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--lt-accent-vermilion);
  color: #f6f2e7;
  font-family: var(--lt-font-display);
  font-size: 1.35rem;
  font-weight: 700;
}

.lt-bento__op-info {
  min-width: 0;
}

.lt-bento__op-name {
  margin: 0;
  font-family: var(--lt-font-display);
  font-size: 1.25rem;
  font-weight: 700;
  letter-spacing: 0.03em;
  color: var(--lt-text-on-console);
}

.lt-bento__op-intro {
  margin: 0.35rem 0 0;
  font-size: 0.82rem;
  line-height: 1.55;
  color: var(--lt-text-on-console-muted);
}

.lt-bento__op-links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  padding: 0 1.1rem 1rem;
}

.lt-op-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.25rem 0.55rem;
  border: 1px solid rgba(236, 229, 214, 0.24);
  font-family: var(--lt-font-mono);
  font-size: 0.64rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--lt-text-on-console);
  transition: background-color 150ms var(--lt-ease-mech), border-color 150ms var(--lt-ease-mech);
}

.lt-op-chip:hover {
  background-color: var(--lt-accent-vermilion);
  border-color: var(--lt-accent-vermilion);
  color: #f6f2e7;
}

/* Manifesto Ivory Paper Card */
.lt-bento__manifesto {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 1.15rem 1.4rem 1.3rem;
  overflow: hidden;
  border-color: var(--lt-border-strong);
}

.lt-bento__watermark {
  position: absolute;
  right: -10px;
  bottom: -14px;
  font-family: var(--lt-font-display);
  font-size: clamp(3.6rem, 6vw, 5.4rem);
  font-weight: 700;
  line-height: 0.9;
  letter-spacing: -0.04em;
  color: var(--lt-watermark);
  pointer-events: none;
  user-select: none;
}

.lt-bento__man-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding-bottom: 0.6rem;
  border-bottom: 1px solid var(--lt-border-hairline);
  font-family: var(--lt-font-mono);
  font-size: 0.64rem;
  letter-spacing: 0.12em;
  color: var(--lt-text-muted);
}

.lt-bento__issue {
  color: var(--lt-accent-vermilion);
  font-weight: 700;
  white-space: nowrap;
  flex-shrink: 0;
}

.lt-bento__man-body {
  position: relative;
  z-index: 2;
  padding: 1.15rem 0;
}

.lt-bento__title {
  margin: 0;
  font-size: clamp(1.75rem, 4.2vw, 3.05rem);
  color: var(--lt-text-primary);
  white-space: nowrap;
}

.lt-bento__title[data-echo]::after {
  animation: lt-echo-shift 520ms var(--lt-ease-mech) 140ms both;
  transition: transform 220ms var(--lt-ease-mech), -webkit-text-stroke-color 220ms var(--lt-ease-mech);
}

.lt-bento__manifesto:hover .lt-bento__title[data-echo]::after {
  transform: translate(7px, 6px);
  -webkit-text-stroke-color: rgba(214, 58, 44, 0.35);
}

.lt-bento__subtitle {
  margin: 0.65rem 0 0;
  font-family: var(--lt-font-mono);
  font-size: 0.78rem;
  letter-spacing: 0.1em;
  color: var(--lt-accent-vermilion);
  font-weight: 700;
}

.lt-bento__desc {
  margin: 0.7rem 0 0;
  font-size: 0.9rem;
  line-height: 1.7;
  color: var(--lt-text-secondary);
  max-width: 50ch;
}

.lt-bento__actions {
  position: relative;
  z-index: 2;
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  padding-top: 0.5rem;
}

/* Telemetry Readout Card */
.lt-bento__telemetry {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  overflow: hidden;
}

.lt-bento__tel-status {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem 0.55rem;
  border-bottom: 1px solid rgba(236, 229, 214, 0.14);
  font-family: var(--lt-font-mono);
  font-size: 0.64rem;
  letter-spacing: 0.11em;
  color: var(--lt-accent-amber);
}

.lt-bento__led {
  width: 7px;
  height: 7px;
  background-color: var(--lt-accent-vermilion);
  flex-shrink: 0;
}

.lt-bento__counter-wrap {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.9rem;
  padding: 1.25rem 1.1rem;
  overflow: hidden;
}

.lt-bento__dot-disc {
  position: absolute;
  right: -18px;
  top: 50%;
  transform: translateY(-50%);
  width: 112px;
  height: 112px;
  border-radius: 50%;
  color: rgba(236, 229, 214, 0.18);
  pointer-events: none;
  transition: transform 520ms var(--lt-ease-mech), color 260ms var(--lt-ease-mech);
}

.lt-bento__telemetry:hover .lt-bento__dot-disc {
  transform: translateY(-50%) rotate(45deg) scale(1.06);
  color: rgba(210, 168, 94, 0.3);
}

.lt-bento__big-num {
  position: relative;
  z-index: 2;
  font-family: var(--lt-font-display);
  font-size: 3.8rem;
  font-weight: 700;
  line-height: 0.88;
  letter-spacing: -0.04em;
  color: var(--lt-accent-vermilion);
}

.lt-bento__big-unit {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  font-family: var(--lt-font-mono);
  font-size: 0.66rem;
  letter-spacing: 0.08em;
  color: var(--lt-text-on-console-muted);
  gap: 0.2rem;
}

.lt-bento__big-unit span:first-child {
  color: var(--lt-text-on-console);
  font-weight: 700;
}

.lt-bento__metrics {
  display: grid;
  grid-template-columns: 1fr 1fr;
  border-top: 1px solid rgba(236, 229, 214, 0.16);
  border-bottom: 1px solid rgba(236, 229, 214, 0.16);
}

.lt-metric-cell {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  padding: 0.7rem 0.9rem;
  border-right: 1px solid rgba(236, 229, 214, 0.16);
  transition: background-color 150ms var(--lt-ease-mech);
}

.lt-metric-cell:last-child {
  border-right: none;
}

.lt-metric-cell:hover {
  background-color: rgba(236, 229, 214, 0.06);
}

.lt-metric-cell__k {
  font-family: var(--lt-font-mono);
  font-size: 0.58rem;
  letter-spacing: 0.08em;
  color: var(--lt-text-on-console-muted);
}

.lt-metric-cell__v {
  font-family: var(--lt-font-display);
  font-size: 1.45rem;
  font-weight: 700;
  color: var(--lt-text-on-console);
  line-height: 1.1;
}

.lt-bento__coords {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.55rem 1rem;
  font-family: var(--lt-font-mono);
  font-size: 0.62rem;
  letter-spacing: 0.09em;
  color: var(--lt-text-on-console-muted);
}
</style>
