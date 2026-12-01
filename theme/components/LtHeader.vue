<script setup lang="ts">
import { useSiteConfig } from 'valaxy'
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import {
  useLoneTrailConfig,
  useModeAndCrt,
  useNavIndicatorState,
  useScrollTelemetry,
  useSearchModal,
} from '../composables'

const siteConfig = useSiteConfig()
const config = useLoneTrailConfig()
const route = useRoute()
const { isDark, isCrtOn, toggleDark, toggleCrt } = useModeAndCrt()
const { openSearch } = useSearchModal()
const { scrollProgress } = useScrollTelemetry()
const lastNavIndicator = useNavIndicatorState()

const mobileMenuOpen = ref(false)
const navRef = ref<HTMLElement | null>(null)
const vernierLeft = ref(lastNavIndicator.value.left)
const vernierWidth = ref(lastNavIndicator.value.width)
const vernierVisible = ref(lastNavIndicator.value.ready)
const vernierAnimated = ref(false)

const isPostRoute = computed(() => route.path.startsWith('/posts/'))

const brandTitle = computed(() => config.value.mission.project || siteConfig.value.title || 'LONE TRAIL')
const brandSub = computed(() => config.value.mission.org || 'ORBITAL ARCHIVE')

function isNavActive(link: string) {
  if (link === '/')
    return route.path === '/' || route.path === '/index.html'
  const norm = link.replace(/\/$/, '')
  return route.path === link || route.path.startsWith(`${norm}/`) || route.path === norm
}

function measureTarget(targetEl?: HTMLElement | null): { left: number; width: number } | null {
  if (!navRef.value)
    return null
  const el = targetEl || (navRef.value.querySelector('.lt-nav__item.is-active') as HTMLElement | null)
  if (!el)
    return null
  const navRect = navRef.value.getBoundingClientRect()
  const itemRect = el.getBoundingClientRect()
  if (itemRect.width <= 0)
    return null
  return {
    left: itemRect.left - navRect.left,
    width: itemRect.width,
  }
}

function syncVernier(animate = true, targetEl?: HTMLElement | null) {
  const rect = measureTarget(targetEl)
  if (!rect) {
    vernierVisible.value = false
    return
  }
  vernierAnimated.value = animate
  vernierLeft.value = rect.left
  vernierWidth.value = rect.width
  vernierVisible.value = true
  if (!targetEl) {
    lastNavIndicator.value = { left: rect.left, width: rect.width, ready: true }
  }
}

function onNavHover(evt: MouseEvent) {
  const el = evt.currentTarget as HTMLElement | null
  if (el)
    syncVernier(true, el)
}

function onNavLeave() {
  syncVernier(true)
}

function onResize() {
  syncVernier(false)
}

onMounted(async () => {
  await nextTick()
  if (lastNavIndicator.value.ready) {
    // Start from previous route's tab position, then glide smoothly to the new active tab
    vernierAnimated.value = false
    vernierLeft.value = lastNavIndicator.value.left
    vernierWidth.value = lastNavIndicator.value.width
    vernierVisible.value = true
    window.requestAnimationFrame(() => {
      syncVernier(true)
    })
  }
  else {
    syncVernier(false)
  }
  window.addEventListener('resize', onResize, { passive: true })
})

onUnmounted(() => {
  if (typeof window !== 'undefined')
    window.removeEventListener('resize', onResize)
})

watch(() => route.path, async () => {
  mobileMenuOpen.value = false
  await nextTick()
  syncVernier(true)
})
</script>

<template>
  <header class="lt-header">
    <!-- Signature 4-Color Retro Mission Stripe Cap -->
    <LtMissionStripe thickness="4px" class="lt-stripe-animate" />

    <div class="lt-header__inner lt-container">
      <!-- Brand Identity Mark -->
      <RouterLink to="/" class="lt-brand">
        <span class="lt-brand__emblem" aria-hidden="true">
          <span class="lt-diamond lt-diamond--solid" />
        </span>
        <span class="lt-brand__text">
          <span class="lt-brand__title">{{ brandTitle }}</span>
          <span class="lt-brand__sub">{{ brandSub }}</span>
        </span>
      </RouterLink>

      <!-- Desktop Numbered Bilingual Navigation with Vernier Caliper Slider -->
      <nav ref="navRef" class="lt-nav" aria-label="Primary Navigation" @mouseleave="onNavLeave">
        <RouterLink
          v-for="item in config.nav"
          :key="item.link"
          :to="item.link"
          class="lt-nav__item"
          :class="{ 'is-active': isNavActive(item.link) }"
          @mouseenter="onNavHover"
        >
          <span class="lt-nav__code">[{{ item.code }}]</span>
          <span class="lt-nav__labels">
            <span class="lt-nav__en">{{ item.en }}</span>
            <span class="lt-nav__zh">{{ item.text }}</span>
          </span>
        </RouterLink>

        <!-- Sliding Mechanical Vernier Caliper Indicator -->
        <span
          class="lt-nav__vernier"
          :class="{ 'is-visible': vernierVisible, 'is-animated': vernierAnimated }"
          :style="{
            transform: `translate3d(${vernierLeft}px, 0, 0)`,
            width: `${vernierWidth}px`,
          }"
          aria-hidden="true"
        >
          <i class="lt-nav__vernier-tick" />
        </span>
      </nav>

      <!-- Instrumentation Switches -->
      <div class="lt-tools">
        <button
          v-if="config.search.enabled !== false"
          type="button"
          class="lt-tool-btn lt-tool-btn--search"
          title="Search Archive (Ctrl+K)"
          @click="openSearch"
        >
          <span class="lt-tool-btn__dot" />
          <span>QUERY</span>
          <kbd class="lt-kbd">⌘K</kbd>
        </button>

        <button
          v-if="config.crtOverlay.enabled !== false"
          type="button"
          class="lt-tool-btn lt-tool-btn--crt"
          :class="{ 'is-on': isCrtOn }"
          title="Toggle Archival Film Grain & Soft Edge Vignette"
          @click="toggleCrt"
        >
          FILM:{{ isCrtOn ? 'ON' : 'OFF' }}
        </button>

        <!-- Physical Aerospace Rocker Switch (Day Archival <-> Night Launchpad) -->
        <button
          type="button"
          class="lt-rocker"
          :aria-pressed="isDark"
          title="Switch Archival Daylight / Midnight Launchpad Mode"
          @click="toggleDark"
        >
          <span class="lt-rocker__side" :class="{ 'is-active': !isDark }">DAY</span>
          <span class="lt-rocker__side" :class="{ 'is-active': isDark }">NGT</span>
        </button>

        <!-- Mobile Drawer Button -->
        <button
          type="button"
          class="lt-mobile-toggle"
          :aria-expanded="mobileMenuOpen"
          aria-label="Toggle Menu"
          @click="mobileMenuOpen = !mobileMenuOpen"
        >
          {{ mobileMenuOpen ? 'CLOSE' : 'MENU' }}
        </button>
      </div>
    </div>

    <!-- Real-Time 2px Orbital Reading Progress Rail on Post Pages -->
    <div v-if="isPostRoute" class="lt-read-rail" aria-hidden="true">
      <span class="lt-read-rail__fill" :style="{ transform: `scaleX(${scrollProgress / 100})` }" />
    </div>

    <!-- Mobile Navigation Drawer -->
    <Transition name="lt-drawer">
      <div v-if="mobileMenuOpen" class="lt-mobile-drawer">
        <div class="lt-container lt-mobile-drawer__inner">
          <RouterLink
            v-for="item in config.nav"
            :key="item.link"
            :to="item.link"
            class="lt-mobile-link"
            :class="{ 'is-active': isNavActive(item.link) }"
          >
            <span class="lt-mobile-link__code">[{{ item.code }}]</span>
            <span class="lt-mobile-link__en">{{ item.en }}</span>
            <span class="lt-mobile-link__zh">{{ item.text }}</span>
          </RouterLink>

          <div class="lt-mobile-drawer__tools">
            <button
              v-if="config.search.enabled !== false"
              type="button"
              class="lt-mech-btn"
              @click="mobileMenuOpen = false; openSearch()"
            >
              QUERY ARCHIVE // 检索档案
            </button>
            <button
              v-if="config.crtOverlay.enabled !== false"
              type="button"
              class="lt-mech-btn"
              @click="toggleCrt"
            >
              FILM: {{ isCrtOn ? 'ON' : 'OFF' }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </header>
</template>

<style scoped>
.lt-header {
  position: sticky;
  top: 0;
  z-index: 80;
  background-color: var(--lt-bg-paper);
  border-bottom: 1px solid var(--lt-border-strong);
  transition: background-color 220ms var(--lt-ease-mech);
}

.lt-header__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.55rem;
  min-height: calc(var(--lt-header-h) - 4px);
}

.lt-brand {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  min-width: 0;
  flex-shrink: 1;
}

.lt-brand__emblem {
  width: 26px;
  height: 26px;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background-color: var(--lt-specimen-bg);
  color: var(--lt-accent-vermilion);
  border: 1px solid var(--lt-border-strong);
  transition: transform 220ms var(--lt-ease-mech);
}

.lt-brand:hover .lt-brand__emblem {
  transform: rotate(90deg);
}

.lt-brand__text {
  display: flex;
  flex-direction: column;
  line-height: 1.05;
  min-width: 0;
}

.lt-brand__title {
  font-family: var(--lt-font-display);
  font-size: 0.96rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--lt-text-primary);
  white-space: nowrap;
}

@media (min-width: 640px) {
  .lt-brand__title {
    font-size: 1.06rem;
  }
}

.lt-brand__sub {
  display: none;
  font-family: var(--lt-font-mono);
  font-size: 0.56rem;
  letter-spacing: 0.12em;
  color: var(--lt-text-muted);
  text-transform: uppercase;
  margin-top: 2px;
  white-space: nowrap;
}

@media (min-width: 1240px) {
  .lt-brand__sub {
    display: block;
  }
}

.lt-nav {
  position: relative;
  display: none;
  align-items: stretch;
  gap: 0.15rem;
  height: calc(var(--lt-header-h) - 4px);
  flex-shrink: 0;
}

@media (min-width: 1080px) {
  .lt-nav {
    display: flex;
  }
}

.lt-nav__item {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0 0.55rem;
  font-family: var(--lt-font-mono);
  color: var(--lt-text-muted);
  white-space: nowrap;
  transition: color 150ms var(--lt-ease-mech), background-color 150ms var(--lt-ease-mech);
}

.lt-nav__item:hover {
  color: var(--lt-text-primary);
  background-color: var(--lt-bg-paper-alt);
}

.lt-nav__item.is-active {
  color: var(--lt-text-primary);
}

/* Vernier Caliper Sliding Vermilion Bar */
.lt-nav__vernier {
  position: absolute;
  left: 0;
  bottom: 0;
  height: 3px;
  background-color: var(--lt-accent-vermilion);
  opacity: 0;
  pointer-events: none;
  will-change: transform, width;
}

.lt-nav__vernier.is-visible {
  opacity: 1;
}

.lt-nav__vernier.is-animated {
  transition: transform 280ms var(--lt-ease-mech), width 280ms var(--lt-ease-mech), opacity 160ms var(--lt-ease-mech);
}

.lt-nav__vernier-tick {
  position: absolute;
  top: -4px;
  left: 50%;
  transform: translateX(-50%) rotate(45deg);
  width: 5px;
  height: 5px;
  background-color: var(--lt-accent-vermilion);
}

.lt-nav__code {
  display: none;
  font-size: 0.6rem;
  color: var(--lt-accent-vermilion);
  font-weight: 700;
}

@media (min-width: 1240px) {
  .lt-nav__code {
    display: inline;
  }
}

.lt-nav__labels {
  display: flex;
  flex-direction: column;
  line-height: 1.1;
}

.lt-nav__en {
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.08em;
}

.lt-nav__zh {
  font-family: var(--lt-font-sans);
  font-size: 0.62rem;
  color: var(--lt-text-muted);
}

.lt-tools {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  flex-shrink: 0;
}

.lt-tool-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.32rem;
  height: 28px;
  padding: 0 0.48rem;
  background: transparent;
  border: 1px solid var(--lt-border-hairline);
  color: var(--lt-text-primary);
  font-family: var(--lt-font-mono);
  font-size: 0.64rem;
  letter-spacing: 0.06em;
  white-space: nowrap;
  cursor: pointer;
  transition: border-color 150ms var(--lt-ease-mech), background-color 150ms var(--lt-ease-mech), color 150ms var(--lt-ease-mech);
}

.lt-tool-btn--search {
  display: none;
}

@media (min-width: 520px) {
  .lt-tool-btn--search {
    display: inline-flex;
  }
}

.lt-tool-btn:hover {
  border-color: var(--lt-border-strong);
  background-color: var(--lt-bg-paper-alt);
}

.lt-tool-btn__dot {
  width: 5px;
  height: 5px;
  background-color: var(--lt-accent-vermilion);
}

.lt-kbd {
  display: none;
  font-family: var(--lt-font-mono);
  font-size: 0.58rem;
  padding: 1px 4px;
  border: 1px solid var(--lt-border-hairline);
  color: var(--lt-text-muted);
}

@media (min-width: 768px) {
  .lt-kbd {
    display: inline-block;
  }
}

.lt-tool-btn--crt {
  display: none;
}

@media (min-width: 720px) {
  .lt-tool-btn--crt {
    display: inline-flex;
  }
}

.lt-tool-btn--crt.is-on {
  border-color: var(--lt-accent-amber);
  color: var(--lt-accent-amber);
}

/* Physical Rocker Switch */
.lt-rocker {
  display: inline-flex;
  height: 28px;
  padding: 2px;
  background-color: var(--lt-bg-paper-alt);
  border: 1px solid var(--lt-border-strong);
  cursor: pointer;
  gap: 2px;
  flex-shrink: 0;
}

.lt-rocker__side {
  display: inline-flex;
  align-items: center;
  padding: 0 0.38rem;
  font-family: var(--lt-font-mono);
  font-size: 0.6rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--lt-text-muted);
  transition: background-color 150ms var(--lt-ease-mech), color 150ms var(--lt-ease-mech);
}

.lt-rocker__side.is-active {
  background-color: var(--lt-accent-vermilion);
  color: #f6f2e7;
}

.lt-mobile-toggle {
  display: inline-flex;
  align-items: center;
  height: 28px;
  padding: 0 0.55rem;
  background-color: var(--lt-specimen-bg);
  color: var(--lt-specimen-text);
  border: 1px solid var(--lt-border-strong);
  font-family: var(--lt-font-mono);
  font-size: 0.64rem;
  letter-spacing: 0.08em;
  white-space: nowrap;
  cursor: pointer;
}

@media (min-width: 1080px) {
  .lt-mobile-toggle {
    display: none;
  }
}

/* Real-Time Post Reading Progress Rail */
.lt-read-rail {
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 2px;
  background-color: transparent;
  pointer-events: none;
}

.lt-read-rail__fill {
  display: block;
  width: 100%;
  height: 100%;
  transform-origin: left center;
  background: linear-gradient(90deg, var(--lt-accent-amber), var(--lt-accent-vermilion));
  transition: transform 90ms linear;
}

.lt-mobile-drawer {
  border-top: 1px solid var(--lt-border-hairline);
  background-color: var(--lt-bg-paper);
}

.lt-mobile-drawer__inner {
  display: flex;
  flex-direction: column;
  padding-block: 0.75rem;
}

.lt-mobile-drawer__tools {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  padding-top: 0.75rem;
  margin-top: 0.35rem;
  border-top: 1px solid var(--lt-border-hairline);
}

.lt-mobile-link {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.7rem 0.5rem;
  border-bottom: 1px solid var(--lt-border-hairline);
  font-family: var(--lt-font-mono);
}

.lt-mobile-link:last-child {
  border-bottom: none;
}

.lt-mobile-link.is-active {
  color: var(--lt-accent-vermilion);
}

.lt-mobile-link__code {
  font-size: 0.7rem;
  color: var(--lt-accent-vermilion);
  font-weight: 700;
}

.lt-mobile-link__en {
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.1em;
}

.lt-mobile-link__zh {
  font-family: var(--lt-font-sans);
  font-size: 0.84rem;
  color: var(--lt-text-muted);
  margin-left: auto;
}

.lt-drawer-enter-active,
.lt-drawer-leave-active {
  transition: opacity 150ms var(--lt-ease-mech);
}

.lt-drawer-enter-from,
.lt-drawer-leave-to {
  opacity: 0;
}
</style>
