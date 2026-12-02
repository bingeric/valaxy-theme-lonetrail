<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useLoneTrailConfig, useModeAndCrt } from '../composables'

const router = useRouter()
const config = useLoneTrailConfig()
const { isDark, initModeAndCrt } = useModeAndCrt()

type AscentPhase = 'idle' | 'closing' | 'ascending' | 'opening'

const phase = ref<AscentPhase>('idle')
const progress = ref(0)
const sectorTitle = ref('LONE TRAIL')
const sectorSub = ref('AD ASTRA — 循此苦旅，以达星辰')
const sectorCode = ref('LAUNCH // 00')

let progressRaf = 0
let phaseTimer: number | undefined
let exitTimer: number | undefined
let failsafeTimer: number | undefined
let removeBefore: (() => void) | null = null
let removeAfter: (() => void) | null = null
let removeError: (() => void) | null = null
let pendingResolve: (() => void) | null = null

const isVisible = computed(() => phase.value !== 'idle')
const altitudeText = computed(() => (progress.value * 4.08).toFixed(1).padStart(5, '0'))
const formattedPct = computed(() => `${String(progress.value).padStart(3, '0')}%`)

const timingProfile = computed(() => {
  const speed = config.value.transition.speed || 'cinematic'
  if (speed === 'fast') {
    return {
      bootClimb: 560,
      bootHold: 640,
      doorClose: 240,
      routeClimb: 320,
      routeHold: 380,
      doorOpen: 380,
    }
  }
  if (speed === 'normal') {
    return {
      bootClimb: 900,
      bootHold: 1000,
      doorClose: 340,
      routeClimb: 500,
      routeHold: 580,
      doorOpen: 540,
    }
  }
  return {
    bootClimb: 1350,
    bootHold: 1500,
    doorClose: 440,
    routeClimb: 740,
    routeHold: 840,
    doorOpen: 720,
  }
})

const stageLabel = computed(() => {
  if (progress.value < 28)
    return 'IGNITION // 点火'
  if (progress.value < 68)
    return 'ASCENT // 爬升'
  if (progress.value < 96)
    return 'BREAKING SKY // 突破天穹'
  return 'ORBIT LOCK // 入轨完成'
})

const arc1Lit = computed(() => progress.value >= 24)
const arc2Lit = computed(() => progress.value >= 56)
const arc3Lit = computed(() => progress.value >= 86)

function describeRoute(path: string): { title: string; sub: string; code: string } {
  if (!path || path === '/' || path === '/index.html') {
    return {
      title: 'TERMINAL',
      sub: 'MAIN CONTROL BOARD // 返回主终端',
      code: 'ORBIT.01 // INDEX',
    }
  }
  if (path.startsWith('/posts/')) {
    return {
      title: 'MISSION LOG',
      sub: 'ARCHIVAL TELEMETRY RECORD // 读取文献档案',
      code: 'DOC // READER',
    }
  }
  if (path.startsWith('/archives')) {
    return {
      title: 'ARCHIVES',
      sub: 'CHRONOLOGICAL LAUNCH TIMELINE // 时间轴档案',
      code: 'ORBIT.02 // LOGS',
    }
  }
  if (path.startsWith('/tags')) {
    return {
      title: 'TAG MATRIX',
      sub: 'SPECIMEN INDEX TABLE // 检索标签矩阵',
      code: 'ORBIT.03 // TAGS',
    }
  }
  if (path.startsWith('/categories')) {
    return {
      title: 'SECTORS',
      sub: 'LABORATORY SECTOR DIRECTORY // 实验室分区',
      code: 'ORBIT.04 // DIR',
    }
  }
  if (path.startsWith('/links')) {
    return {
      title: 'ORBITAL RELAY',
      sub: 'EXTERNAL SIGNAL DIRECTORY // 友好站点通联录',
      code: 'ORBIT.05 // LINKS',
    }
  }
  if (path.startsWith('/about')) {
    return {
      title: 'DOSSIER',
      sub: 'PUBLIC CLEARANCE RECORD // 关于观测站',
      code: 'ORBIT.06 // ABOUT',
    }
  }
  return {
    title: 'SIGNAL CHECK',
    sub: 'LOCATING ORBITAL COORDINATES // 定位轨道坐标',
    code: 'NAV // SYNC',
  }
}

function clearAllTimers() {
  if (typeof window === 'undefined')
    return
  if (progressRaf)
    window.cancelAnimationFrame(progressRaf)
  if (phaseTimer)
    window.clearTimeout(phaseTimer)
  if (exitTimer)
    window.clearTimeout(exitTimer)
  if (failsafeTimer)
    window.clearTimeout(failsafeTimer)
  progressRaf = 0
}

function forceResetCurtain() {
  clearAllTimers()
  if (pendingResolve) {
    pendingResolve()
    pendingResolve = null
  }
  phase.value = 'idle'
  progress.value = 0
}

function runProgressRamp(from: number, to: number, durationMs: number) {
  if (typeof window === 'undefined') {
    progress.value = to
    return
  }
  if (progressRaf)
    window.cancelAnimationFrame(progressRaf)

  const start = performance.now()
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / durationMs)
    // Smooth aerospace launch acceleration-then-lock curve
    const eased = t < 0.5
      ? 2 * t * t
      : 1 - (-2 * t + 2) ** 3 / 2
    progress.value = Math.round(from + (to - from) * eased)
    if (t < 1)
      progressRaf = window.requestAnimationFrame(step)
    else
      progress.value = to
  }
  progressRaf = window.requestAnimationFrame(step)
}

function isReducedMotion(): boolean {
  return typeof window !== 'undefined'
    && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
}

function runInitialBoot() {
  if (
    typeof window === 'undefined'
    || isReducedMotion()
    || config.value.transition.enabled === false
    || config.value.transition.bootOnFirstLoad === false
  ) {
    return
  }

  const t = timingProfile.value
  clearAllTimers()
  sectorTitle.value = config.value.mission.project || 'LONE TRAIL'
  sectorSub.value = config.value.mission.motto || 'AD ASTRA — 循此苦旅，以达星辰'
  sectorCode.value = 'BOOT // LAUNCHPAD'
  progress.value = 0
  phase.value = 'ascending'

  runProgressRamp(0, 100, t.bootClimb)

  phaseTimer = window.setTimeout(() => {
    phase.value = 'opening'
    exitTimer = window.setTimeout(() => {
      phase.value = 'idle'
      progress.value = 0
    }, t.doorOpen + 20)
  }, t.bootHold)
}

onMounted(() => {
  initModeAndCrt()
  runInitialBoot()

  removeBefore = router.beforeEach((to, from) => {
    // Same-path anchor or query updates (TOC clicks, tag filter) remain instant
    if (to.path === from.path)
      return true
    if (isReducedMotion() || config.value.transition.enabled === false)
      return true

    if (pendingResolve) {
      pendingResolve()
      pendingResolve = null
    }

    const t = timingProfile.value
    clearAllTimers()
    const meta = describeRoute(to.path)
    sectorTitle.value = meta.title
    sectorSub.value = meta.sub
    sectorCode.value = meta.code
    progress.value = 0
    phase.value = 'closing'

    // Safety failsafe so a failed chunk or aborted route can never trap the curtain on screen
    failsafeTimer = window.setTimeout(() => {
      if (phase.value !== 'idle')
        forceResetCurtain()
    }, 4500)

    // Close split bay doors smoothly before swapping the underlying route
    return new Promise<boolean>((resolve) => {
      const done = () => {
        pendingResolve = null
        resolve(true)
      }
      pendingResolve = done
      phaseTimer = window.setTimeout(() => {
        phase.value = 'ascending'
        runProgressRamp(0, 100, t.routeClimb)
        done()
      }, t.doorClose + 10)
    })
  })

  removeAfter = router.afterEach((to, from) => {
    if (to.path === from.path || phase.value === 'idle')
      return

    const t = timingProfile.value
    phaseTimer = window.setTimeout(() => {
      phase.value = 'opening'
      exitTimer = window.setTimeout(() => {
        clearAllTimers()
        phase.value = 'idle'
        progress.value = 0
      }, t.doorOpen + 20)
    }, t.routeHold)
  })

  removeError = router.onError(() => {
    forceResetCurtain()
  })
})

onUnmounted(() => {
  forceResetCurtain()
  removeBefore?.()
  removeAfter?.()
  removeError?.()
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="isVisible"
      class="lt-ascent"
      :class="[`is-${phase}`, isDark ? 'is-dark' : 'is-light']"
      :style="{
        '--ascent-close-ms': `${timingProfile.doorClose}ms`,
        '--ascent-open-ms': `${timingProfile.doorOpen}ms`,
      }"
      aria-hidden="true"
    >
      <!-- LEFT LAUNCH BAY DOOR -->
      <div class="lt-bay lt-bay--left">
        <div class="lt-bay__grid" />
        <div class="lt-bay__hud-top">
          <i class="lt-bay__led" />
          <span>{{ config.mission.org || 'ORBITAL ARCHIVE // SEC-04' }}</span>
        </div>
        <div class="lt-bay__hud-bottom">
          <span>AD ASTRA // 循此苦旅，以达星辰</span>
        </div>
        <!-- Vertical 4-Color Retro Mission Stripe along inner seam -->
        <div class="lt-bay__seam-stripe">
          <span
            v-for="(c, i) in config.missionStripeColors"
            :key="i"
            :style="{ backgroundColor: c }"
          />
        </div>
      </div>

      <!-- RIGHT LAUNCH BAY DOOR -->
      <div class="lt-bay lt-bay--right">
        <div class="lt-bay__grid" />
        <div class="lt-bay__hud-top lt-bay__hud-top--right">
          <span>{{ sectorCode }}</span>
        </div>
        <div class="lt-bay__hud-bottom lt-bay__hud-bottom--right">
          <span>COORD // {{ config.mission.coordinates || '38.89°N 77.03°W' }}</span>
        </div>
        <!-- Vertical 4-Color Retro Mission Stripe along inner seam -->
        <div class="lt-bay__seam-stripe lt-bay__seam-stripe--right">
          <span
            v-for="(c, i) in config.missionStripeColors"
            :key="i"
            :style="{ backgroundColor: c }"
          />
        </div>
      </div>

      <!-- CENTER ORBITAL ASCENT TELEMETRY & SKY-BREAKING BEAM -->
      <div class="lt-ascent__stage">
        <!-- Concentric Atmospheric Horizon Arcs (illuminated sequentially during ascent) -->
        <svg class="lt-ascent__arcs" viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid slice" fill="none">
          <!-- Layer 3: High Orbit / Firmament Sky-Break Arc (408 KM) -->
          <path
            d="M -80 260 Q 600 95 1280 260"
            class="lt-arc"
            :class="{ 'is-lit': arc3Lit, 'is-apex': arc3Lit }"
            stroke-dasharray="10 8"
          />
          <!-- Layer 2: Karman Line Arc (100 KM) -->
          <path
            d="M -80 430 Q 600 285 1280 430"
            class="lt-arc"
            :class="{ 'is-lit': arc2Lit }"
          />
          <!-- Layer 1: Troposphere Arc (012 KM) -->
          <path
            d="M -80 595 Q 600 475 1280 595"
            class="lt-arc"
            :class="{ 'is-lit': arc1Lit }"
            stroke-dasharray="4 6"
          />

          <!-- Center Target Orbital Reticle -->
          <circle cx="600" cy="380" r="148" stroke="var(--ascent-reticle-outer)" stroke-width="1" stroke-dasharray="5 7" />
          <circle
            cx="600"
            cy="380"
            r="96"
            :stroke="arc2Lit ? 'var(--ascent-amber)' : 'var(--ascent-reticle-inner)'"
            stroke-width="1.35"
            stroke-dasharray="52 18"
            class="lt-ascent__reticle-spin"
            style="transform-origin: 600px 380px;"
          />
        </svg>

        <!-- Vertical Amber-Gold & Vermilion Orbital Ignition Beam -->
        <div class="lt-beam-axis">
          <div class="lt-beam-plume" :style="{ transform: `scaleY(${Math.max(0.04, progress / 100)})` }" />
          <div class="lt-beam-core" :style="{ transform: `scaleY(${Math.max(0.04, progress / 100)})` }" />
          <!-- Climbing Rhine Diamond Apex -->
          <div
            class="lt-beam-apex"
            :style="{ bottom: `${Math.min(92, Math.max(8, progress * 0.84 + 8))}%` }"
          >
            <span class="lt-beam-apex__outer" />
            <span class="lt-beam-apex__inner" />
          </div>
        </div>

        <!-- Left Side: Sector Title & Trajectory Identity -->
        <div class="lt-ascent__left-panel">
          <span class="lt-ascent__eyebrow">ORBITAL ASCENT // 黎明升空序列</span>
          <div class="lt-ascent__title" :data-echo="sectorTitle">
            {{ sectorTitle }}
          </div>
          <div class="lt-ascent__sub">
            {{ sectorSub }}
          </div>
          <div class="lt-ascent__milestones">
            <span :class="{ 'is-done': arc1Lit }">012 KM · TROPO</span>
            <span :class="{ 'is-done': arc2Lit }">100 KM · KARMAN</span>
            <span :class="{ 'is-done': arc3Lit }">408 KM · SKY-BREAK</span>
          </div>
        </div>

        <!-- Right Side: Live Ascending Altimeter & Ruler -->
        <div class="lt-ascent__right-panel">
          <div class="lt-altimeter">
            <div class="lt-altimeter__head">
              <span>ALTITUDE // 海拔高度</span>
              <span class="lt-altimeter__pct">{{ formattedPct }}</span>
            </div>
            <div class="lt-altimeter__num">
              <span>{{ altitudeText }}</span>
              <small>KM</small>
            </div>
            <div class="lt-altimeter__bar">
              <span class="lt-altimeter__fill" :style="{ width: `${progress}%` }" />
            </div>
            <div class="lt-altimeter__stage">
              <i class="lt-bay__led" />
              <span>{{ stageLabel }}</span>
            </div>
          </div>

          <!-- Scrolling Vertical Altitude Ruler Ticks -->
          <div class="lt-ruler" aria-hidden="true">
            <div class="lt-ruler__ticks" :style="{ transform: `translateY(${progress * 0.72}px)` }" />
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
/* Split Launch Bay Door Keyframes (Unhurried Hydraulic Aerospace Pacing) */
@keyframes lt-door-left-close {
  0% {
    transform: translate3d(-102%, 0, 0);
  }
  100% {
    transform: translate3d(0%, 0, 0);
  }
}

@keyframes lt-door-right-close {
  0% {
    transform: translate3d(102%, 0, 0);
  }
  100% {
    transform: translate3d(0%, 0, 0);
  }
}

@keyframes lt-door-left-open {
  0% {
    transform: translate3d(0%, 0, 0);
  }
  100% {
    transform: translate3d(-104%, 0, 0);
  }
}

@keyframes lt-door-right-open {
  0% {
    transform: translate3d(0%, 0, 0);
  }
  100% {
    transform: translate3d(104%, 0, 0);
  }
}

@keyframes lt-stage-fade-in {
  0% {
    opacity: 0;
    transform: scale(0.985);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes lt-stage-fade-out {
  0% {
    opacity: 1;
    transform: scale(1);
  }
  100% {
    opacity: 0;
    transform: scale(1.03);
  }
}

@keyframes lt-reticle-rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

/* ==========================================================================
   Dual-Mode Palette Tokens: DAY (Archival Cream) vs NGT (Midnight Launchpad)
   ========================================================================== */
.lt-ascent {
  /* Default: DAY Archival Manual Palette */
  --ascent-bg: #eae2d2;
  --ascent-panel-bg: rgba(246, 242, 231, 0.94);
  --ascent-ink: #141414;
  --ascent-muted: #565c66;
  --ascent-border: rgba(20, 20, 20, 0.22);
  --ascent-panel-border: rgba(20, 20, 20, 0.68);
  --ascent-grid-minor: rgba(20, 20, 20, 0.055);
  --ascent-grid-major: rgba(20, 20, 20, 0.12);
  --ascent-vermilion: #d63a2c;
  --ascent-amber: #b8822e;
  --ascent-arc-idle: rgba(20, 20, 20, 0.17);
  --ascent-arc-lit: rgba(184, 130, 46, 0.78);
  --ascent-arc-apex: rgba(214, 58, 44, 0.92);
  --ascent-reticle-outer: rgba(20, 20, 20, 0.16);
  --ascent-reticle-inner: rgba(20, 20, 20, 0.24);
  --ascent-beam-plume: linear-gradient(to top, rgba(214, 58, 44, 0.24) 0%, rgba(199, 147, 62, 0.3) 60%, rgba(214, 58, 44, 0.08) 100%);
  --ascent-beam-core: linear-gradient(to top, #d63a2c 0%, #c7933e 60%, #141414 100%);
  --ascent-apex-inner: #141414;
  --ascent-apex-outer: #d63a2c;
  --ascent-apex-fill: rgba(246, 242, 231, 0.9);
  --ascent-echo-stroke: rgba(214, 58, 44, 0.34);
  --ascent-track-bg: rgba(20, 20, 20, 0.12);
  --ascent-milestone-done-bg: rgba(214, 58, 44, 0.1);
  --ascent-ruler-tick: rgba(20, 20, 20, 0.45);

  position: fixed;
  inset: 0;
  z-index: 9990;
  overflow: hidden;
  color: var(--ascent-ink);
}

/* NGT: Midnight Launchpad Palette */
.lt-ascent.is-dark {
  --ascent-bg: #0d1118;
  --ascent-panel-bg: rgba(20, 25, 34, 0.88);
  --ascent-ink: #ece5d6;
  --ascent-muted: #8f98a6;
  --ascent-border: rgba(236, 229, 214, 0.16);
  --ascent-panel-border: rgba(236, 229, 214, 0.26);
  --ascent-grid-minor: rgba(236, 229, 214, 0.04);
  --ascent-grid-major: rgba(236, 229, 214, 0.085);
  --ascent-vermilion: #e85138;
  --ascent-amber: #e89b3c;
  --ascent-arc-idle: rgba(236, 229, 214, 0.14);
  --ascent-arc-lit: rgba(210, 168, 94, 0.68);
  --ascent-arc-apex: rgba(232, 81, 56, 0.88);
  --ascent-reticle-outer: rgba(236, 229, 214, 0.14);
  --ascent-reticle-inner: rgba(236, 229, 214, 0.22);
  --ascent-beam-plume: linear-gradient(to top, rgba(214, 58, 44, 0.34) 0%, rgba(232, 155, 60, 0.44) 55%, rgba(246, 242, 231, 0.24) 100%);
  --ascent-beam-core: linear-gradient(to top, #d63a2c 0%, #e89b3c 55%, #f6f2e7 100%);
  --ascent-apex-inner: #f6f2e7;
  --ascent-apex-outer: #e89b3c;
  --ascent-apex-fill: rgba(214, 58, 44, 0.26);
  --ascent-echo-stroke: rgba(232, 81, 56, 0.45);
  --ascent-track-bg: rgba(236, 229, 214, 0.14);
  --ascent-milestone-done-bg: rgba(210, 168, 94, 0.14);
  --ascent-ruler-tick: rgba(236, 229, 214, 0.52);
}

.lt-ascent.is-opening {
  pointer-events: none;
}

/* Launch Bay Doors */
.lt-bay {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 50.2%;
  background-color: var(--ascent-bg);
  overflow: hidden;
  will-change: transform;
}

.lt-bay--left {
  left: 0;
  border-right: 1px solid var(--ascent-border);
}

.lt-bay--right {
  right: 0;
  border-left: 1px solid var(--ascent-border);
}

.lt-ascent.is-closing .lt-bay--left {
  animation: lt-door-left-close var(--ascent-close-ms, 440ms) cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

.lt-ascent.is-closing .lt-bay--right {
  animation: lt-door-right-close var(--ascent-close-ms, 440ms) cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

.lt-ascent.is-opening .lt-bay--left {
  animation: lt-door-left-open var(--ascent-open-ms, 720ms) cubic-bezier(0.68, 0, 0.22, 1) forwards;
}

.lt-ascent.is-opening .lt-bay--right {
  animation: lt-door-right-open var(--ascent-open-ms, 720ms) cubic-bezier(0.68, 0, 0.22, 1) forwards;
}

.lt-bay__grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(to right, var(--ascent-grid-minor) 1px, transparent 1px),
    linear-gradient(to bottom, var(--ascent-grid-minor) 1px, transparent 1px),
    linear-gradient(to right, var(--ascent-grid-major) 1px, transparent 1px),
    linear-gradient(to bottom, var(--ascent-grid-major) 1px, transparent 1px);
  background-size: 32px 32px, 32px 32px, 160px 160px, 160px 160px;
}

/* Vertical 4-Color Retro Mission Stripe along inner parting seam */
.lt-bay__seam-stripe {
  position: absolute;
  top: 0;
  bottom: 0;
  right: 0;
  width: 5px;
  display: flex;
  flex-direction: column;
}

.lt-bay__seam-stripe--right {
  right: auto;
  left: 0;
}

.lt-bay__seam-stripe span {
  flex: 1 1 25%;
}

.lt-bay__hud-top,
.lt-bay__hud-bottom {
  position: absolute;
  left: 1.75rem;
  right: 1.75rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-family: var(--lt-font-mono);
  font-size: 0.66rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--ascent-muted);
}

.lt-bay__hud-top {
  top: 1.15rem;
}

.lt-bay__hud-bottom {
  bottom: 1.15rem;
}

.lt-bay__hud-top--right,
.lt-bay__hud-bottom--right {
  justify-content: flex-end;
}

.lt-bay__hud-top--right {
  color: var(--ascent-vermilion);
  font-weight: 700;
}

.lt-bay__led {
  display: inline-block;
  width: 6px;
  height: 6px;
  background-color: var(--ascent-vermilion);
  animation: lt-pulse-led 1.1s ease-in-out infinite;
  flex-shrink: 0;
}

/* Center Stage Overlay */
.lt-ascent__stage {
  position: absolute;
  inset: 0;
  z-index: 4;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  animation: lt-stage-fade-in 360ms var(--lt-ease-mech) both;
}

.lt-ascent.is-opening .lt-ascent__stage {
  animation: lt-stage-fade-out 380ms var(--lt-ease-mech) forwards;
}

.lt-ascent__arcs {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.lt-arc {
  stroke: var(--ascent-arc-idle);
  stroke-width: 1.25;
  transition: stroke 320ms var(--lt-ease-mech), stroke-width 320ms var(--lt-ease-mech);
}

.lt-arc.is-lit {
  stroke: var(--ascent-arc-lit);
  stroke-width: 1.85;
}

.lt-arc.is-apex {
  stroke: var(--ascent-arc-apex);
  stroke-width: 2.1;
}

.lt-ascent__reticle-spin {
  animation: lt-reticle-rotate 14s linear infinite;
}

/* Vertical Orbital Launch Beam */
.lt-beam-axis {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 36px;
  display: flex;
  justify-content: center;
}

.lt-beam-plume {
  position: absolute;
  bottom: 0;
  width: 26px;
  height: 100%;
  transform-origin: bottom center;
  background: var(--ascent-beam-plume);
  filter: blur(5px);
}

.lt-beam-core {
  position: absolute;
  bottom: 0;
  width: 2px;
  height: 100%;
  transform-origin: bottom center;
  background: var(--ascent-beam-core);
}

.lt-beam-apex {
  position: absolute;
  left: 50%;
  transform: translate(-50%, 50%);
  width: 22px;
  height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.lt-beam-apex__outer {
  position: absolute;
  width: 18px;
  height: 18px;
  border: 1.5px solid var(--ascent-apex-outer);
  background-color: var(--ascent-apex-fill);
  transform: rotate(45deg);
}

.lt-beam-apex__inner {
  width: 8px;
  height: 8px;
  background-color: var(--ascent-apex-inner);
  transform: rotate(45deg);
}

/* Left & Right Readout Panels flanking the Launch Beam */
.lt-ascent__left-panel {
  position: absolute;
  right: calc(50% + 48px);
  width: min(380px, 40vw);
  text-align: right;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.lt-ascent__eyebrow {
  font-family: var(--lt-font-mono);
  font-size: 0.66rem;
  letter-spacing: 0.16em;
  color: var(--ascent-vermilion);
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.lt-ascent__title {
  position: relative;
  display: inline-block;
  font-family: var(--lt-font-display);
  font-size: clamp(1.9rem, 4.4vw, 3.25rem);
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.02em;
  color: var(--ascent-ink);
  text-transform: uppercase;
}

.lt-ascent__title::after {
  content: attr(data-echo);
  position: absolute;
  left: 5px;
  top: 5px;
  color: transparent;
  -webkit-text-stroke: 1px var(--ascent-echo-stroke);
}

.lt-ascent__sub {
  margin-top: 0.65rem;
  font-family: var(--lt-font-mono);
  font-size: 0.74rem;
  letter-spacing: 0.08em;
  color: var(--ascent-muted);
}

.lt-ascent__milestones {
  margin-top: 1.15rem;
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.45rem;
  font-family: var(--lt-font-mono);
  font-size: 0.6rem;
  letter-spacing: 0.1em;
}

.lt-ascent__milestones span {
  padding: 0.18rem 0.45rem;
  border: 1px solid var(--ascent-border);
  color: var(--ascent-muted);
  transition: border-color 240ms var(--lt-ease-mech), color 240ms var(--lt-ease-mech), background-color 240ms var(--lt-ease-mech);
}

.lt-ascent__milestones span.is-done {
  border-color: var(--ascent-vermilion);
  color: var(--ascent-ink);
  background-color: var(--ascent-milestone-done-bg);
}

.lt-ascent__right-panel {
  position: absolute;
  left: calc(50% + 48px);
  display: flex;
  align-items: center;
  gap: 1.25rem;
}

.lt-altimeter {
  width: min(290px, 36vw);
  padding: 1rem 1.1rem;
  background-color: var(--ascent-panel-bg);
  border: 1px solid var(--ascent-panel-border);
  border-left: 3px solid var(--ascent-vermilion);
}

.lt-altimeter__head {
  display: flex;
  justify-content: space-between;
  font-family: var(--lt-font-mono);
  font-size: 0.62rem;
  letter-spacing: 0.12em;
  color: var(--ascent-muted);
}

.lt-altimeter__pct {
  color: var(--ascent-vermilion);
  font-weight: 700;
}

.lt-altimeter__num {
  margin-top: 0.45rem;
  display: flex;
  align-items: baseline;
  gap: 0.45rem;
  font-family: var(--lt-font-display);
  font-size: clamp(2rem, 3.8vw, 2.9rem);
  font-weight: 700;
  line-height: 1;
  color: var(--ascent-ink);
  font-variant-numeric: tabular-nums;
}

.lt-altimeter__num small {
  font-family: var(--lt-font-mono);
  font-size: 0.8rem;
  color: var(--ascent-vermilion);
  letter-spacing: 0.1em;
}

.lt-altimeter__bar {
  margin-top: 0.75rem;
  height: 4px;
  background-color: var(--ascent-track-bg);
  overflow: hidden;
}

.lt-altimeter__fill {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, var(--ascent-amber) 0%, var(--ascent-vermilion) 100%);
  transition: width 90ms linear;
}

.lt-altimeter__stage {
  margin-top: 0.65rem;
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  font-family: var(--lt-font-mono);
  font-size: 0.64rem;
  letter-spacing: 0.1em;
  color: var(--ascent-vermilion);
  font-weight: 700;
}

.lt-ruler {
  display: none;
  width: 14px;
  height: 150px;
  border-left: 1px solid var(--ascent-border);
  overflow: hidden;
}

@media (min-width: 960px) {
  .lt-ruler {
    display: block;
  }
}

.lt-ruler__ticks {
  width: 100%;
  height: 240px;
  margin-top: -70px;
  background-image: repeating-linear-gradient(
    to bottom,
    var(--ascent-ruler-tick) 0px,
    var(--ascent-ruler-tick) 1px,
    transparent 1px,
    transparent 10px
  );
}

/* Mobile Responsive Stack */
@media (max-width: 767px) {
  .lt-ascent__left-panel {
    position: relative;
    right: auto;
    width: 84vw;
    text-align: center;
    align-items: center;
    margin-bottom: 1.5rem;
  }

  .lt-ascent__milestones {
    justify-content: center;
  }

  .lt-ascent__right-panel {
    position: relative;
    left: auto;
  }

  .lt-altimeter {
    width: 82vw;
  }

  .lt-ascent__stage {
    flex-direction: column;
    padding-inline: 1rem;
  }

  .lt-bay__hud-top,
  .lt-bay__hud-bottom {
    left: 0.9rem;
    right: 0.9rem;
    font-size: 0.56rem;
  }
}
</style>
