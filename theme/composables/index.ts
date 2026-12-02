import type { Post } from 'valaxy'
import { useSiteStore, useThemeConfig } from 'valaxy'
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { defaultThemeConfig } from '../node'
import type { ThemeConfig } from '../types'

/**
 * Strongly-typed theme config merged with Lone Trail defaults.
 */
export function useLoneTrailConfig() {
  const raw = useThemeConfig<ThemeConfig>()
  return computed<Required<ThemeConfig>>(() => {
    const val = raw.value || {}
    return {
      ...defaultThemeConfig,
      ...val,
      crtOverlay: {
        ...defaultThemeConfig.crtOverlay,
        ...(val.crtOverlay || {}),
      },
      transition: {
        ...defaultThemeConfig.transition,
        ...(val.transition || {}),
      },
      citation: {
        ...defaultThemeConfig.citation,
        ...(val.citation || {}),
      },
      mission: {
        ...defaultThemeConfig.mission,
        ...(val.mission || {}),
      },
      hero: {
        ...defaultThemeConfig.hero,
        ...(val.hero || {}),
      },
      audio: {
        ...defaultThemeConfig.audio,
        ...(val.audio || {}),
      },
      search: {
        ...defaultThemeConfig.search,
        ...(val.search || {}),
      },
      comments: {
        ...defaultThemeConfig.comments,
        ...(val.comments || {}),
      },
      footer: {
        ...defaultThemeConfig.footer,
        ...(val.footer || {}),
      },
      nav: val.nav && val.nav.length ? val.nav : defaultThemeConfig.nav,
      links: val.links ?? defaultThemeConfig.links,
      missionStripeColors: val.missionStripeColors || defaultThemeConfig.missionStripeColors,
    }
  })
}

/* -------------------------------------------------------------------------- */
/* Color Mode (Archival Light <-> Midnight Launchpad Dark) + CRT Toggle       */
/* -------------------------------------------------------------------------- */
const COLOR_KEY = 'lt-color-mode'
const VUEUSE_COLOR_KEY = 'vueuse-color-scheme'
const CRT_KEY = 'lt-crt-enabled'

const isDark = ref(false)
const isCrtOn = ref(true)
const modeInitialized = ref(false)

function applyDomClasses() {
  if (typeof document === 'undefined')
    return
  const html = document.documentElement
  html.classList.toggle('dark', isDark.value)
  html.classList.toggle('lt-crt-on', isCrtOn.value)
  html.setAttribute('data-lt-mode', isDark.value ? 'dark' : 'light')
}

function persistColorMode(dark: boolean) {
  if (typeof window === 'undefined')
    return
  const mode = dark ? 'dark' : 'light'
  window.localStorage.setItem(COLOR_KEY, mode)
  // Keep Valaxy's internal VueUse useDark in lockstep so reloads never flash OS dark mode
  window.localStorage.setItem(VUEUSE_COLOR_KEY, mode)
}

export function useModeAndCrt() {
  const config = useLoneTrailConfig()

  function initModeAndCrt() {
    if (modeInitialized.value || typeof window === 'undefined')
      return
    modeInitialized.value = true

    const savedMode = window.localStorage.getItem(COLOR_KEY)
    if (savedMode === 'dark' || savedMode === 'light') {
      isDark.value = savedMode === 'dark'
    }
    else {
      isDark.value = config.value.defaultColorMode === 'dark'
    }
    persistColorMode(isDark.value)

    const savedCrt = window.localStorage.getItem(CRT_KEY)
    if (savedCrt === '1' || savedCrt === '0') {
      isCrtOn.value = savedCrt === '1'
    }
    else {
      isCrtOn.value = config.value.crtOverlay.enabled !== false && config.value.crtOverlay.defaultOn !== false
    }

    applyDomClasses()
    // Guard against Valaxy's internal useValaxyApp() applying system dark class on hydration
    window.requestAnimationFrame(() => applyDomClasses())
  }

  function toggleDark() {
    const goingDark = !isDark.value
    const commit = () => {
      isDark.value = goingDark
      persistColorMode(goingDark)
      applyDomClasses()
    }

    if (
      typeof document === 'undefined'
      || typeof window === 'undefined'
      || !('startViewTransition' in document)
      || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      commit()
      return
    }

    const html = document.documentElement
    // Disable CSS color transitions during snapshot capture so ::view-transition-new(root)
    // freezes 100% final target colors instead of muddy mid-transition frames.
    html.classList.add('lt-theme-switching')

    const transition = (document as unknown as {
      startViewTransition: (cb: () => Promise<void> | void) => {
        ready: Promise<void>
        finished: Promise<void>
      }
    }).startViewTransition(async () => {
      commit()
      await nextTick()
      // Force style flush before the browser captures the new root snapshot
      void html.offsetHeight
    })

    transition.ready.then(() => {
      const clipPath = goingDark
        ? ['inset(0 100% 0 0)', 'inset(0 0 0 0)']
        : ['inset(0 0 0 100%)', 'inset(0 0 0 0)']

      html.animate(
        { clipPath },
        {
          duration: 460,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'forwards',
          pseudoElement: '::view-transition-new(root)',
        },
      )
    }).catch(() => {})

    transition.finished.finally(() => {
      html.classList.remove('lt-theme-switching')
    }).catch(() => {
      html.classList.remove('lt-theme-switching')
    })
  }

  function setDark(val: boolean) {
    isDark.value = val
    persistColorMode(val)
    applyDomClasses()
  }

  function toggleCrt() {
    isCrtOn.value = !isCrtOn.value
    if (typeof window !== 'undefined')
      window.localStorage.setItem(CRT_KEY, isCrtOn.value ? '1' : '0')
    applyDomClasses()
  }

  return {
    isDark,
    isCrtOn,
    initModeAndCrt,
    toggleDark,
    setDark,
    toggleCrt,
  }
}

/* -------------------------------------------------------------------------- */
/* Scroll-driven Orbital Telemetry (Altitude / Pitch / Progress / Coords)     */
/* -------------------------------------------------------------------------- */
const scrollProgress = ref(0)
const scrollY = ref(0)
let scrollListeners = 0

function updateScroll() {
  if (typeof window === 'undefined' || typeof document === 'undefined')
    return
  const y = window.scrollY || document.documentElement.scrollTop || 0
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
  scrollY.value = y
  scrollProgress.value = Math.min(100, Math.max(0, Math.round((y / max) * 100)))
}

export function useScrollTelemetry() {
  onMounted(() => {
    updateScroll()
    if (scrollListeners === 0) {
      window.addEventListener('scroll', updateScroll, { passive: true })
      window.addEventListener('resize', updateScroll, { passive: true })
    }
    scrollListeners++
  })

  onUnmounted(() => {
    scrollListeners = Math.max(0, scrollListeners - 1)
    if (scrollListeners === 0 && typeof window !== 'undefined') {
      window.removeEventListener('scroll', updateScroll)
      window.removeEventListener('resize', updateScroll)
    }
  })

  // Dynamic aerospace coordinates shifting gently with scroll
  const altitudeKm = computed(() => (408.0 + scrollProgress.value * 1.84).toFixed(1))
  const orbitalLat = computed(() => (38.89 + scrollProgress.value * 0.142).toFixed(2))
  const orbitalLon = computed(() => (77.03 + scrollProgress.value * 0.218).toFixed(2))
  const orbitalAngle = computed(() => (scrollProgress.value * 1.8).toFixed(1))

  return {
    scrollY,
    scrollProgress,
    altitudeKm,
    orbitalLat,
    orbitalLon,
    orbitalAngle,
  }
}

/* -------------------------------------------------------------------------- */
/* Terminal Data-Decode Entrance Animation                                    */
/* -------------------------------------------------------------------------- */
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789//-+◇#'

export function useTerminalDecode(targetText: () => string, enabled: () => boolean = () => true) {
  const displayText = ref(targetText())
  let timer: number | undefined

  function runDecode() {
    const finalStr = targetText()
    if (typeof window === 'undefined' || !enabled()) {
      displayText.value = finalStr
      return
    }
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      displayText.value = finalStr
      return
    }

    if (timer)
      window.clearInterval(timer)

    let frame = 0
    const totalFrames = Math.min(22, Math.max(10, finalStr.length + 6))

    timer = window.setInterval(() => {
      frame++
      const revealCount = Math.floor((frame / totalFrames) * finalStr.length)
      let next = ''
      for (let i = 0; i < finalStr.length; i++) {
        const ch = finalStr[i]
        if (i < revealCount || ch === ' ') {
          next += ch
        }
        else {
          next += GLYPHS[(frame * 7 + i * 13) % GLYPHS.length]
        }
      }
      displayText.value = next
      if (frame >= totalFrames) {
        displayText.value = finalStr
        if (timer)
          window.clearInterval(timer)
      }
    }, 32)
  }

  onMounted(() => {
    runDecode()
  })

  watch(targetText, () => {
    runDecode()
  })

  onUnmounted(() => {
    if (timer)
      window.clearInterval(timer)
  })

  return { displayText, runDecode }
}

/* -------------------------------------------------------------------------- */
/* Ctrl+K Terminal Search Modal State                                         */
/* -------------------------------------------------------------------------- */
const isSearchOpen = ref(false)

export function useSearchModal() {
  function openSearch() {
    isSearchOpen.value = true
  }
  function closeSearch() {
    isSearchOpen.value = false
  }
  function toggleSearch() {
    isSearchOpen.value = !isSearchOpen.value
  }
  return {
    isSearchOpen,
    openSearch,
    closeSearch,
    toggleSearch,
  }
}

/* -------------------------------------------------------------------------- */
/* Film Strip Image Lightbox State                                            */
/* -------------------------------------------------------------------------- */
export interface LightboxImage {
  src: string
  alt: string
  indexLabel?: string
}

const lightboxImages = ref<LightboxImage[]>([])
const lightboxActiveIndex = ref(-1)

export function useLightbox() {
  const isOpen = computed(() => lightboxActiveIndex.value >= 0 && lightboxActiveIndex.value < lightboxImages.value.length)
  const currentImage = computed(() => isOpen.value ? lightboxImages.value[lightboxActiveIndex.value] : null)

  function openLightbox(images: LightboxImage[], index = 0) {
    lightboxImages.value = images
    lightboxActiveIndex.value = index
  }

  function closeLightbox() {
    lightboxActiveIndex.value = -1
  }

  function nextImage() {
    if (!lightboxImages.value.length)
      return
    lightboxActiveIndex.value = (lightboxActiveIndex.value + 1) % lightboxImages.value.length
  }

  function prevImage() {
    if (!lightboxImages.value.length)
      return
    lightboxActiveIndex.value = (lightboxActiveIndex.value - 1 + lightboxImages.value.length) % lightboxImages.value.length
  }

  return {
    isOpen,
    currentImage,
    lightboxImages,
    lightboxActiveIndex,
    openLightbox,
    closeLightbox,
    nextImage,
    prevImage,
  }
}

/* -------------------------------------------------------------------------- */
/* Indexed Posts & Formatting Helpers                                         */
/* -------------------------------------------------------------------------- */
export interface IndexedPost extends Post {
  docCode: string
  indexNum: string
}

export function formatDocIndex(num: number): string {
  return String(num).padStart(2, '0')
}

export function formatIsoDate(dateVal?: string | number | Date): string {
  if (!dateVal)
    return '0000.00.00'
  const d = new Date(dateVal)
  if (Number.isNaN(d.getTime()))
    return String(dateVal).slice(0, 10).replace(/-/g, '.')
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}.${m}.${day}`
}

export function normalizeCategory(cat?: string | string[]): string {
  if (!cat)
    return 'GENERAL'
  if (Array.isArray(cat))
    return cat[0] || 'GENERAL'
  return cat
}

export function normalizeTags(tags?: string | string[]): string[] {
  if (!tags)
    return []
  return Array.isArray(tags) ? tags : [tags]
}

export function useIndexedPosts() {
  const site = useSiteStore()
  return computed<IndexedPost[]>(() => {
    const list = site.postList || []
    return list.map((post, idx) => {
      const code = formatDocIndex(idx + 1)
      return {
        ...post,
        indexNum: code,
        docCode: `DOC.${code}`,
      }
    })
  })
}

/* -------------------------------------------------------------------------- */
/* Persistent Vernier Nav Indicator State (glides across layout switches)     */
/* -------------------------------------------------------------------------- */
const lastNavIndicator = ref<{ left: number; width: number; ready: boolean }>({
  left: 0,
  width: 0,
  ready: false,
})

export function useNavIndicatorState() {
  return lastNavIndicator
}

/* -------------------------------------------------------------------------- */
/* Mechanical Odometer Number Roll-Up (Apollo / Lone Trail Counter)           */
/* -------------------------------------------------------------------------- */
export function useOdometerNumber(targetFn: () => number, duration = 560) {
  const current = ref(targetFn())
  let rafId = 0

  function animateTo(target: number) {
    if (typeof window === 'undefined') {
      current.value = target
      return
    }
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      current.value = target
      return
    }
    if (rafId)
      window.cancelAnimationFrame(rafId)

    const startTime = performance.now()
    const from = 0
    current.value = from

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration)
      // Mechanical decel curve
      const eased = 1 - (1 - t) ** 3
      current.value = Math.round(from + (target - from) * eased)
      if (t < 1)
        rafId = window.requestAnimationFrame(step)
      else
        current.value = target
    }

    rafId = window.requestAnimationFrame(step)
  }

  onMounted(() => {
    animateTo(targetFn())
  })

  watch(targetFn, (next) => {
    animateTo(next)
  })

  onUnmounted(() => {
    if (rafId && typeof window !== 'undefined')
      window.cancelAnimationFrame(rafId)
  })

  return current
}
