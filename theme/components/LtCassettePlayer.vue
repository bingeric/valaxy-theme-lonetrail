<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue'
import { useLoneTrailConfig } from '../composables'

const config = useLoneTrailConfig()
const tracks = computed(() => config.value.audio.tracks || [])
const isExpanded = ref(false)
const isPlaying = ref(false)
const isMuted = ref(false)
const trackIndex = ref(0)
const eqBars = ref<number[]>([22, 48, 30, 62, 40, 26, 54, 34])

const currentTrack = computed(() => tracks.value[trackIndex.value] || {
  code: 'SIDE-A // 01',
  title: 'ORBITAL DRIFT',
  artist: 'TELEMETRY',
  duration: '∞ LOOP',
})

// Audio engine supports either external MP3/OGG URLs or a peaceful built-in Web Audio space pad
let htmlAudio: HTMLAudioElement | null = null
let audioCtx: AudioContext | null = null
let synthNodes: OscillatorNode[] = []
let masterGain: GainNode | null = null
let eqTimer: number | undefined

const SYNTH_CHORDS: number[][] = [
  [130.81, 196.0, 246.94, 329.63], // Cmaj7 — warm orbital calm
  [110.0, 164.81, 220.0, 293.66],  // Am9 — nocturnal launchpad
  [146.83, 220.0, 261.63, 329.63], // Dm9 — archival pulse
]

function stopAllAudio() {
  if (htmlAudio) {
    htmlAudio.pause()
    htmlAudio.currentTime = 0
    htmlAudio = null
  }
  if (synthNodes.length) {
    synthNodes.forEach((osc) => {
      try {
        osc.stop()
        osc.disconnect()
      }
      catch {}
    })
    synthNodes = []
  }
  if (masterGain) {
    try {
      masterGain.disconnect()
    }
    catch {}
    masterGain = null
  }
  if (eqTimer) {
    window.clearInterval(eqTimer)
    eqTimer = undefined
  }
}

function startEqLoop() {
  if (typeof window === 'undefined')
    return
  if (eqTimer)
    window.clearInterval(eqTimer)
  eqTimer = window.setInterval(() => {
    eqBars.value = eqBars.value.map((_, i) => {
      const base = 24 + ((Math.sin(Date.now() / 220 + i * 1.1) + 1) * 28)
      return Math.min(96, Math.max(16, Math.round(base + Math.random() * 22)))
    })
  }, 150)
}

function startPlayback() {
  if (typeof window === 'undefined')
    return
  stopAllAudio()

  const track = currentTrack.value
  if (track.url) {
    htmlAudio = new Audio(track.url)
    htmlAudio.loop = true
    htmlAudio.volume = isMuted.value ? 0 : 0.55
    htmlAudio.play().catch(() => {
      stopAllAudio()
      isPlaying.value = false
    })
  }
  else {
    // Built-in gentle analog orbital synth pad (zero external network dependency)
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (AudioCtx) {
      if (!audioCtx)
        audioCtx = new AudioCtx()
      if (audioCtx.state === 'suspended')
        audioCtx.resume()

      const filter = audioCtx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 540

      masterGain = audioCtx.createGain()
      const targetGain = isMuted.value ? 0.0001 : 0.055
      masterGain.gain.setValueAtTime(0.0001, audioCtx.currentTime)
      masterGain.gain.exponentialRampToValueAtTime(targetGain, audioCtx.currentTime + 0.6)

      filter.connect(masterGain)
      masterGain.connect(audioCtx.destination)

      const chord = SYNTH_CHORDS[trackIndex.value % SYNTH_CHORDS.length]
      synthNodes = chord.map((freq, idx) => {
        const osc = audioCtx!.createOscillator()
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle'
        osc.frequency.value = freq
        osc.detune.value = (idx - 1.5) * 4
        osc.connect(filter)
        osc.start()
        return osc
      })
    }
  }

  isPlaying.value = true
  startEqLoop()
}

function togglePlay() {
  if (isPlaying.value) {
    stopAllAudio()
    isPlaying.value = false
  }
  else {
    startPlayback()
  }
}

function toggleMute() {
  isMuted.value = !isMuted.value
  if (htmlAudio)
    htmlAudio.volume = isMuted.value ? 0 : 0.55
  if (masterGain && audioCtx)
    masterGain.gain.setTargetAtTime(isMuted.value ? 0.0001 : 0.055, audioCtx.currentTime, 0.08)
}

function switchTrack(delta: number) {
  if (!tracks.value.length)
    return
  trackIndex.value = (trackIndex.value + delta + tracks.value.length) % tracks.value.length
  if (isPlaying.value)
    startPlayback()
}

onUnmounted(() => {
  stopAllAudio()
  if (audioCtx) {
    audioCtx.close().catch(() => {})
    audioCtx = null
  }
})
</script>

<template>
  <aside
    v-if="config.audio.enabled !== false && tracks.length"
    class="lt-cassette"
    :class="{ 'is-expanded': isExpanded, 'is-playing': isPlaying }"
    aria-label="Cassette Audio Deck"
  >
    <!-- Compact Bar Mode -->
    <div v-if="!isExpanded" class="lt-cassette__pill">
      <button
        type="button"
        class="lt-cassette__play-mini"
        :title="isPlaying ? 'Pause Tape' : 'Play Tape'"
        @click="togglePlay"
      >
        {{ isPlaying ? '||' : '▶' }}
      </button>

      <button type="button" class="lt-cassette__pill-info" @click="isExpanded = true">
        <span class="lt-cassette__eq" aria-hidden="true">
          <i
            v-for="(h, i) in eqBars.slice(0, 5)"
            :key="i"
            class="lt-cassette__eq-bar"
            :style="{ height: isPlaying ? `${h}%` : '22%' }"
          />
        </span>
        <span class="lt-cassette__pill-title">{{ currentTrack.title }}</span>
        <span class="lt-cassette__pill-caret">▲</span>
      </button>
    </div>

    <!-- Expanded Dual-Reel Cassette Deck -->
    <div v-else class="lt-cassette__deck">
      <LtMissionStripe thickness="3px" />

      <div class="lt-cassette__deck-head">
        <span class="lt-cassette__deck-tag">
          <span class="lt-cassette__led" :class="{ 'lt-led-blink': isPlaying }" />
          {{ currentTrack.code || 'SIDE-A' }}
        </span>
        <div class="lt-cassette__head-btns">
          <button type="button" class="lt-cassette__collapse" @click="toggleMute">
            {{ isMuted ? 'MUTED' : 'VOL:ON' }}
          </button>
          <button type="button" class="lt-cassette__collapse" @click="isExpanded = false">
            HIDE ▼
          </button>
        </div>
      </div>

      <!-- Dual Mechanical Tape Reels Window -->
      <div class="lt-cassette__window">
        <div class="lt-cassette__reel" :class="{ 'lt-spin-reel': isPlaying }">
          <span class="lt-cassette__reel-hub" />
        </div>
        <div class="lt-cassette__eq lt-cassette__eq--deck" aria-hidden="true">
          <i
            v-for="(h, i) in eqBars"
            :key="i"
            class="lt-cassette__eq-bar"
            :style="{ height: isPlaying ? `${h}%` : '18%' }"
          />
        </div>
        <div class="lt-cassette__reel" :class="{ 'lt-spin-reel': isPlaying }">
          <span class="lt-cassette__reel-hub" />
        </div>
      </div>

      <div class="lt-cassette__meta">
        <div class="lt-cassette__track-title">{{ currentTrack.title }}</div>
        <div class="lt-cassette__track-sub">
          <span>{{ currentTrack.artist || 'ANALOG SIGNAL' }}</span>
          <span>{{ currentTrack.duration || 'LOOP' }}</span>
        </div>
      </div>

      <div class="lt-cassette__controls">
        <button type="button" class="lt-cassette__btn" @click="switchTrack(-1)">
          &lt;&lt; PREV
        </button>
        <button
          type="button"
          class="lt-cassette__btn lt-cassette__btn--primary"
          @click="togglePlay"
        >
          {{ isPlaying ? 'STOP ■' : 'PLAY ▶' }}
        </button>
        <button type="button" class="lt-cassette__btn" @click="switchTrack(1)">
          NEXT &gt;&gt;
        </button>
      </div>
    </div>
  </aside>
</template>

<style scoped>
.lt-cassette {
  position: fixed;
  right: 16px;
  bottom: 16px;
  z-index: 60;
  font-family: var(--lt-font-mono);
}

.lt-cassette__pill {
  display: flex;
  align-items: stretch;
  background-color: var(--lt-bg-console);
  color: var(--lt-text-on-console);
  border: 1px solid var(--lt-border-console);
  height: 36px;
}

.lt-cassette__play-mini {
  width: 36px;
  background-color: var(--lt-accent-vermilion);
  color: #f6f2e7;
  border: none;
  font-family: var(--lt-font-mono);
  font-size: 0.72rem;
  font-weight: 700;
  cursor: pointer;
}

.lt-cassette__play-mini:hover {
  filter: brightness(1.08);
}

.lt-cassette__pill-info {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0 0.75rem;
  background: transparent;
  border: none;
  color: var(--lt-text-on-console);
  font-family: var(--lt-font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.08em;
  cursor: pointer;
}

.lt-cassette__pill-title {
  max-width: 140px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.lt-cassette__pill-caret {
  font-size: 0.58rem;
  color: var(--lt-accent-amber);
}

.lt-cassette__deck {
  width: 288px;
  background-color: var(--lt-bg-console);
  color: var(--lt-text-on-console);
  border: 1px solid var(--lt-border-console);
}

.lt-cassette__deck-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.5rem 0.75rem;
  border-bottom: 1px solid rgba(236, 229, 214, 0.16);
  font-size: 0.62rem;
  letter-spacing: 0.08em;
  white-space: nowrap;
}

.lt-cassette__deck-tag {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
}

.lt-cassette__led {
  width: 6px;
  height: 6px;
  background-color: var(--lt-accent-vermilion);
}

.lt-cassette__head-btns {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
}

.lt-cassette__collapse {
  background: transparent;
  border: none;
  color: var(--lt-text-on-console-muted);
  font-family: var(--lt-font-mono);
  font-size: 0.6rem;
  cursor: pointer;
}

.lt-cassette__collapse:hover {
  color: var(--lt-text-on-console);
}

.lt-cassette__window {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin: 0.75rem;
  padding: 0.7rem 0.9rem;
  background-color: #0b0d12;
  border: 1px solid rgba(236, 229, 214, 0.18);
}

.lt-cassette__reel {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 2px dashed rgba(236, 229, 214, 0.68);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.lt-cassette__reel-hub {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  border: 2px solid var(--lt-accent-amber);
}

.lt-cassette__eq {
  display: flex;
  align-items: flex-end;
  gap: 2px;
  height: 16px;
}

.lt-cassette__eq--deck {
  flex: 1;
  justify-content: center;
  height: 30px;
  gap: 4px;
}

.lt-cassette__eq-bar {
  display: block;
  width: 3px;
  background-color: var(--lt-accent-amber);
  transition: height 140ms linear;
}

.lt-cassette__eq--deck .lt-cassette__eq-bar {
  width: 4px;
}

.lt-cassette__meta {
  padding: 0 0.75rem 0.65rem;
}

.lt-cassette__track-title {
  font-family: var(--lt-font-display);
  font-size: 0.85rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.lt-cassette__track-sub {
  display: flex;
  justify-content: space-between;
  font-size: 0.62rem;
  color: var(--lt-text-on-console-muted);
  margin-top: 0.15rem;
}

.lt-cassette__controls {
  display: grid;
  grid-template-columns: 1fr 1.2fr 1fr;
  border-top: 1px solid rgba(236, 229, 214, 0.18);
}

.lt-cassette__btn {
  padding: 0.5rem 0.3rem;
  background: transparent;
  border: none;
  border-right: 1px solid rgba(236, 229, 214, 0.16);
  color: var(--lt-text-on-console);
  font-family: var(--lt-font-mono);
  font-size: 0.64rem;
  letter-spacing: 0.08em;
  cursor: pointer;
}

.lt-cassette__btn:last-child {
  border-right: none;
}

.lt-cassette__btn:hover {
  background-color: rgba(236, 229, 214, 0.1);
}

.lt-cassette__btn--primary {
  background-color: var(--lt-accent-vermilion);
  color: #f6f2e7;
  font-weight: 700;
}

.lt-cassette__btn--primary:hover {
  background-color: #b82d21;
}
</style>
