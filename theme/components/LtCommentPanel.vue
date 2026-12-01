<script setup lang="ts">
import { useSiteConfig } from 'valaxy'
import { useLoneTrailConfig } from '../composables'

const siteConfig = useSiteConfig()
const config = useLoneTrailConfig()
</script>

<template>
  <section
    v-if="config.comments.enabled !== false"
    class="lt-comment-panel lt-paper-panel lt-crosshair"
    aria-label="Communications Log Comments"
  >
    <div class="lt-comment-panel__head">
      <div class="lt-comment-panel__title">
        <span class="lt-diamond lt-diamond--solid" />
        <span>{{ config.comments.title || 'COMMS LOG // 外部通讯记录' }}</span>
      </div>
      <span class="lt-comment-panel__status">
        {{ siteConfig.comment?.enable ? 'CHANNEL OPEN' : 'STANDBY SLOT' }}
      </span>
    </div>

    <div class="lt-comment-panel__body">
      <slot>
        <div class="lt-comment-panel__placeholder">
          <p class="lt-comment-panel__code">
            &gt; COMMS_RELAY_STATUS: READY FOR VALAXY ADDON
          </p>
          <p class="lt-comment-panel__notice">
            {{ config.comments.notice }}
          </p>
        </div>
      </slot>
    </div>
  </section>
</template>

<style scoped>
.lt-comment-panel {
  margin-top: 2.25rem;
  overflow: hidden;
}

.lt-comment-panel__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.7rem 1.1rem;
  background-color: var(--lt-specimen-bg);
  color: var(--lt-specimen-text);
  border-bottom: 1px solid var(--lt-border-strong);
  font-family: var(--lt-font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.11em;
}

.lt-comment-panel__title {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.lt-comment-panel__title .lt-diamond {
  color: var(--lt-accent-vermilion);
}

.lt-comment-panel__status {
  color: var(--lt-accent-amber);
}

.lt-comment-panel__body {
  padding: 1.25rem 1.2rem;
}

.lt-comment-panel__placeholder {
  border: 1px dashed var(--lt-border-hairline);
  padding: 1rem 1.15rem;
  background-color: var(--lt-bg-paper-alt);
}

.lt-comment-panel__code {
  margin: 0;
  font-family: var(--lt-font-mono);
  font-size: 0.72rem;
  letter-spacing: 0.08em;
  color: var(--lt-accent-vermilion);
}

.lt-comment-panel__notice {
  margin: 0.45rem 0 0;
  font-size: 0.85rem;
  color: var(--lt-text-secondary);
}
</style>
