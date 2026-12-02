<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { useLoneTrailConfig, useScrollTelemetry } from '../composables'

const config = useLoneTrailConfig()
const { scrollProgress, altitudeKm, orbitalLat, orbitalLon, orbitalAngle } = useScrollTelemetry()

const parallaxX = ref(0)
const parallaxY = ref(0)

let targetX = 0
let targetY = 0
let curX = 0
let curY = 0
let rafId = 0

function tickParallax() {
  curX += (targetX - curX) * 0.08
  curY += (targetY - curY) * 0.08
  parallaxX.value = Number(curX.toFixed(2))
  parallaxY.value = Number(curY.toFixed(2))

  if (Math.abs(targetX - curX) > 0.04 || Math.abs(targetY - curY) > 0.04) {
    rafId = window.requestAnimationFrame(tickParallax)
  }
  else {
    rafId = 0
  }
}

function onMouseMove(e: MouseEvent) {
  const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2
  const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2
  targetX = -nx * 10
  targetY = -ny * 10
  if (!rafId)
    rafId = window.requestAnimationFrame(tickParallax)
}

onMounted(() => {
  if (typeof window === 'undefined')
    return
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
    return
  window.addEventListener('mousemove', onMouseMove, { passive: true })
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('mousemove', onMouseMove)
    if (rafId)
      window.cancelAnimationFrame(rafId)
  }
})
</script>

<template>
  <div class="lt-orbital-backdrop" aria-hidden="true">
    <!-- Top-right Concentric Orbital Diagram with Radar Sector & Cruising Satellites -->
    <div
      class="lt-orbital-wrap"
      :style="{ transform: `translate3d(${parallaxX}px, ${parallaxY}px, 0)` }"
    >
      <svg
        class="lt-orbital-svg"
        viewBox="0 0 600 600"
        fill="none"
        :style="{ transform: `rotate(${orbitalAngle}deg)` }"
      >
        <defs>
          <radialGradient id="lt-radar-grad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="var(--lt-accent-vermilion)" stop-opacity="0.16" />
            <stop offset="100%" stop-color="var(--lt-accent-vermilion)" stop-opacity="0" />
          </radialGradient>
        </defs>

        <!-- Low-saturation Sweeping Radar Sector -->
        <g class="lt-spin-radar" style="transform-origin: 300px 300px;">
          <path d="M300 300 L518 300 A218 218 0 0 1 454 454 Z" fill="url(#lt-radar-grad)" />
          <line x1="300" y1="300" x2="518" y2="300" stroke="var(--lt-accent-vermilion)" stroke-opacity="0.34" stroke-width="1" />
        </g>

        <!-- Static Concentric Drafting Rings -->
        <circle cx="300" cy="300" r="270" stroke="var(--lt-orbital-stroke)" stroke-width="1" stroke-dasharray="4 8" />
        <circle cx="300" cy="300" r="218" stroke="var(--lt-orbital-stroke)" stroke-width="1" />
        <circle cx="300" cy="300" r="158" stroke="var(--lt-orbital-stroke)" stroke-width="1" stroke-dasharray="14 6 2 6" />
        <circle cx="300" cy="300" r="96" stroke="var(--lt-accent-vermilion)" stroke-width="1" stroke-opacity="0.32" />
        <line x1="16" y1="300" x2="584" y2="300" stroke="var(--lt-orbital-stroke)" stroke-width="0.75" />
        <line x1="300" y1="16" x2="300" y2="584" stroke="var(--lt-orbital-stroke)" stroke-width="0.75" />

        <!-- Outer Cruising Satellite -->
        <g class="lt-sat-outer" style="transform-origin: 300px 300px;">
          <circle cx="518" cy="300" r="4.2" fill="var(--lt-accent-vermilion)" />
          <circle cx="518" cy="300" r="9" stroke="var(--lt-accent-vermilion)" stroke-opacity="0.4" stroke-width="1" />
        </g>

        <!-- Inner Counter-Orbiting Amber Beacon -->
        <g class="lt-sat-inner" style="transform-origin: 300px 300px;">
          <circle cx="300" cy="142" r="3.4" fill="var(--lt-accent-amber)" />
          <circle cx="300" cy="142" r="7.5" stroke="var(--lt-accent-amber)" stroke-opacity="0.4" stroke-width="1" />
        </g>
      </svg>
    </div>
  </div>

  <!-- Bottom-left Live Scroll-Driven Orbital Telemetry Chip (paired with Cassette Deck) -->
  <div v-if="config.draftingGrid !== false" class="lt-scroll-hud" aria-hidden="true">
    <span class="lt-scroll-hud__dot" />
    <span class="lt-scroll-hud__pair">
      <span class="lt-scroll-hud__k">ALT</span>
      <span class="lt-scroll-hud__v">{{ altitudeKm }} KM</span>
    </span>
    <span class="lt-scroll-hud__sep">|</span>
    <span class="lt-scroll-hud__pair">
      <span class="lt-scroll-hud__k">POS</span>
      <span class="lt-scroll-hud__v">{{ orbitalLat }}°N {{ orbitalLon }}°W</span>
    </span>
    <span class="lt-scroll-hud__sep">|</span>
    <span class="lt-scroll-hud__pair">
      <span class="lt-scroll-hud__k">TRK</span>
      <span class="lt-scroll-hud__v lt-scroll-hud__v--accent">{{ String(scrollProgress).padStart(3, '0') }}%</span>
    </span>
  </div>
</template>

<style scoped>
.lt-orbital-backdrop {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  overflow: hidden;
}

.lt-orbital-wrap {
  position: absolute;
  top: -170px;
  right: -170px;
  width: 580px;
  height: 580px;
  will-change: transform;
}

.lt-orbital-svg {
  width: 100%;
  height: 100%;
  transition: transform 160ms linear;
}

@keyframes lt-sat-orbit {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@keyframes lt-sat-orbit-rev {
  from {
    transform: rotate(360deg);
  }
  to {
    transform: rotate(0deg);
  }
}

.lt-sat-outer {
  animation: lt-sat-orbit 34s linear infinite;
}

.lt-sat-inner {
  animation: lt-sat-orbit-rev 24s linear infinite;
}

.lt-scroll-hud {
  display: none;
  position: fixed;
  left: 16px;
  bottom: 16px;
  height: 36px;
  padding: 0 0.75rem;
  background-color: var(--lt-bg-console);
  border: 1px solid var(--lt-border-console);
  font-family: var(--lt-font-mono);
  font-size: 0.64rem;
  letter-spacing: 0.08em;
  color: var(--lt-text-on-console-muted);
  z-index: 55;
  pointer-events: none;
  align-items: center;
  gap: 0.5rem;
  white-space: nowrap;
}

@media (min-width: 1024px) {
  .lt-scroll-hud {
    display: inline-flex;
  }
}

.lt-scroll-hud__dot {
  width: 6px;
  height: 6px;
  background-color: var(--lt-accent-vermilion);
  flex-shrink: 0;
}

.lt-scroll-hud__pair {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
}

.lt-scroll-hud__sep {
  opacity: 0.32;
}

.lt-scroll-hud__k {
  color: var(--lt-text-on-console-muted);
}

.lt-scroll-hud__v {
  color: var(--lt-text-on-console);
  font-weight: 700;
}

.lt-scroll-hud__v--accent {
  color: var(--lt-accent-amber);
}
</style>
