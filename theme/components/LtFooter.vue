<script setup lang="ts">
import { useSiteConfig } from 'valaxy'
import { computed, onMounted, ref } from 'vue'
import { useLoneTrailConfig } from '../composables'

const siteConfig = useSiteConfig()
const config = useLoneTrailConfig()

const currentYear = new Date().getFullYear()
const yearSpan = computed(() => {
  const since = config.value.footer.since
  if (!since || since >= currentYear)
    return `${currentYear}`
  return `${since}–${currentYear}`
})

const uptimeDays = ref<string | null>(null)

onMounted(() => {
  const raw = config.value.footer.launchDate
  if (!raw)
    return
  const start = new Date(raw)
  if (Number.isNaN(start.getTime()))
    return
  const diff = Math.max(1, Math.floor((Date.now() - start.getTime()) / 86_400_000) + 1)
  uptimeDays.value = String(diff).padStart(3, '0')
})
</script>

<template>
  <footer class="lt-footer">
    <div class="lt-footer__hazard">
      <div class="lt-container lt-footer__hazard-inner">
        <span class="lt-footer__hazard-strip lt-hazard-stripe" aria-hidden="true" />
        <span class="lt-footer__hazard-text">{{ config.footer.hazardBanner }}</span>
        <span class="lt-footer__hazard-strip lt-hazard-stripe" aria-hidden="true" />
      </div>
    </div>

    <div class="lt-container lt-footer__body">
      <div class="lt-footer__left">
        <div class="lt-footer__brand">
          <span class="lt-diamond lt-diamond--solid" />
          <span>{{ config.mission.project || siteConfig.title }}</span>
          <span class="lt-footer__org">{{ config.mission.org }}</span>
        </div>
        <p class="lt-footer__motto">
          {{ config.footer.motto }}
        </p>
      </div>

      <div class="lt-footer__right">
        <div class="lt-footer__telemetry">
          <span v-if="uptimeDays" class="lt-footer__uptime">
            UPTIME // DAY {{ uptimeDays }}
          </span>
          <a
            v-if="config.footer.rssUrl"
            :href="config.footer.rssUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="lt-footer__rss"
          >
            RSS // FEED
          </a>
        </div>
        <div class="lt-footer__copy">
          © {{ yearSpan }} {{ siteConfig.author?.name || siteConfig.title }} · ALL ARCHIVES RESERVED
        </div>
        <div v-if="config.footer.powered !== false" class="lt-footer__powered">
          POWERED BY
          <a href="https://valaxy.site" target="_blank" rel="noopener noreferrer">VALAXY</a>
          // THEME
          <span class="lt-footer__theme-name">LONE TRAIL</span>
        </div>
      </div>
    </div>

    <LtMissionStripe thickness="4px" />
  </footer>
</template>

<style scoped>
.lt-footer {
  position: relative;
  z-index: 10;
  margin-top: 4rem;
  background-color: var(--lt-specimen-bg);
  color: var(--lt-specimen-text);
  border-top: 2px solid var(--lt-border-strong);
}

.lt-footer__hazard {
  border-bottom: 1px solid var(--lt-specimen-border);
  padding: 0.45rem 0;
  background-color: rgba(255, 255, 255, 0.02);
}

.lt-footer__hazard-inner {
  display: flex;
  align-items: center;
  gap: 0.9rem;
}

.lt-footer__hazard-strip {
  flex: 1;
  height: 8px;
  opacity: 0.45;
  background-image: repeating-linear-gradient(
    -45deg,
    rgba(236, 229, 214, 0.72) 0px,
    rgba(236, 229, 214, 0.72) 4px,
    transparent 4px,
    transparent 9px
  );
}

.lt-footer__hazard-text {
  font-family: var(--lt-font-mono);
  font-size: 0.62rem;
  letter-spacing: 0.14em;
  color: var(--lt-specimen-muted);
  text-transform: uppercase;
  text-align: center;
}

.lt-footer__body {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding-top: 1.85rem;
  padding-bottom: 3.75rem;
}

@media (min-width: 768px) {
  .lt-footer__body {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
}

.lt-footer__brand {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  font-family: var(--lt-font-display);
  font-size: 0.98rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.lt-footer__brand .lt-diamond {
  color: var(--lt-accent-vermilion);
}

.lt-footer__org {
  font-family: var(--lt-font-mono);
  font-size: 0.64rem;
  color: var(--lt-specimen-muted);
  letter-spacing: 0.12em;
}

.lt-footer__motto {
  margin: 0.4rem 0 0;
  font-family: var(--lt-font-mono);
  font-size: 0.74rem;
  letter-spacing: 0.08em;
  color: var(--lt-accent-amber);
}

.lt-footer__right {
  font-family: var(--lt-font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.08em;
  color: var(--lt-specimen-muted);
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.lt-footer__telemetry {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.6rem;
}

@media (min-width: 768px) {
  .lt-footer__right {
    text-align: right;
    align-items: flex-end;
  }
}

.lt-footer__uptime {
  padding: 0.14rem 0.48rem;
  border: 1px solid rgba(236, 229, 214, 0.24);
  color: var(--lt-accent-amber);
  font-size: 0.62rem;
}

.lt-footer__rss {
  padding: 0.14rem 0.48rem;
  border: 1px solid var(--lt-accent-vermilion);
  color: var(--lt-specimen-text);
  font-size: 0.62rem;
  transition: background-color 150ms var(--lt-ease-mech);
}

.lt-footer__rss:hover {
  background-color: var(--lt-accent-vermilion);
  color: #f6f2e7;
}

.lt-footer__powered a {
  color: var(--lt-specimen-text);
  border-bottom: 1px solid var(--lt-accent-vermilion);
}

.lt-footer__theme-name {
  color: var(--lt-accent-vermilion);
  font-weight: 700;
}
</style>
