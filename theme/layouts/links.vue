<script setup lang="ts">
import { useFrontmatter } from 'valaxy'
import { computed } from 'vue'
import { formatDocIndex, useLoneTrailConfig } from '../composables'
import type { LinkItem } from '../types'

const frontmatter = useFrontmatter()
const config = useLoneTrailConfig()

const links = computed<LinkItem[]>(() => {
  const fmLinks = (frontmatter.value as Record<string, any>).links
  if (Array.isArray(fmLinks) && fmLinks.length)
    return fmLinks
  return config.value.links || []
})
</script>

<template>
  <LtLayoutShell>
    <div class="lt-container">
      <header class="lt-page-banner lt-console-panel lt-crosshair">
        <div class="lt-page-banner__top">
          <span>ORBITAL RELAY DIRECTORY // 友好站点通联录</span>
          <span>{{ formatDocIndex(links.length) }} ACTIVE NODES</span>
        </div>
        <h1 class="lt-page-banner__title lt-echo-title" data-echo="LINKS">
          LINKS
        </h1>
        <p class="lt-page-banner__sub">
          {{ frontmatter.description || '与观测站保持长期信号同步的合作伙伴、研究者与独立博客节点。' }}
        </p>
        <LtMissionStripe thickness="4px" />
      </header>

      <div v-if="links.length" class="lt-links-grid">
        <a
          v-for="(item, idx) in links"
          :key="item.url"
          :href="item.url"
          target="_blank"
          rel="noopener noreferrer"
          class="lt-link-card lt-paper-panel lt-crosshair"
        >
          <div class="lt-link-card__top">
            <span class="lt-link-card__code">{{ item.code || `NODE-${formatDocIndex(idx + 1)}` }}</span>
            <span v-if="item.sector" class="lt-link-card__sector">{{ item.sector }}</span>
          </div>

          <div class="lt-link-card__body">
            <div class="lt-link-card__avatar">
              <img v-if="item.avatar" :src="item.avatar" :alt="item.name" loading="lazy">
              <span v-else>{{ item.name.slice(0, 2).toUpperCase() }}</span>
            </div>
            <div class="lt-link-card__info">
              <h3 class="lt-link-card__name">{{ item.name }}</h3>
              <p class="lt-link-card__desc">{{ item.desc }}</p>
            </div>
          </div>

          <div class="lt-link-card__foot">
            <span class="lt-link-card__url">{{ item.url.replace(/^https?:\/\//, '') }}</span>
            <span class="lt-link-card__go">CONNECT →</span>
          </div>
        </a>
      </div>

      <div class="lt-links-prose lt-paper-panel">
        <div class="lt-prose markdown-body">
          <RouterView />
        </div>
      </div>

      <LtCommentPanel />
    </div>
  </LtLayoutShell>
</template>

<style scoped>
.lt-page-banner {
  margin-bottom: 1.75rem;
  overflow: hidden;
}

.lt-page-banner__top {
  display: flex;
  justify-content: space-between;
  padding: 0.7rem 1.4rem;
  border-bottom: 1px solid rgba(236, 229, 214, 0.16);
  font-family: var(--lt-font-mono);
  font-size: 0.66rem;
  letter-spacing: 0.12em;
  color: var(--lt-accent-amber);
}

.lt-page-banner__title {
  margin: 1.2rem 1.4rem 0;
  font-size: clamp(2rem, 4vw, 2.9rem);
  color: var(--lt-text-on-console);
}

.lt-page-banner__sub {
  margin: 0.55rem 1.4rem 1.35rem;
  font-size: 0.9rem;
  color: var(--lt-text-on-console-muted);
}

.lt-links-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
  margin-bottom: 2rem;
}

@media (min-width: 768px) {
  .lt-links-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 1080px) {
  .lt-links-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.lt-link-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.lt-link-card:hover {
  border-color: var(--lt-accent-vermilion);
  transform: translateY(-2px);
}

.lt-link-card__top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.65rem 1rem 0.45rem;
  border-bottom: 1px solid var(--lt-border-hairline);
  font-family: var(--lt-font-mono);
  font-size: 0.64rem;
  letter-spacing: 0.1em;
}

.lt-link-card__code {
  color: var(--lt-accent-vermilion);
  font-weight: 700;
}

.lt-link-card__sector {
  color: var(--lt-text-muted);
  text-transform: uppercase;
}

.lt-link-card__body {
  display: flex;
  gap: 0.9rem;
  padding: 1rem;
  flex: 1;
}

.lt-link-card__avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  border: 1.5px solid var(--lt-border-strong);
  background-color: var(--lt-bg-console);
  color: var(--lt-text-on-console);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--lt-font-display);
  font-weight: 700;
  overflow: hidden;
  flex-shrink: 0;
}

.lt-link-card__avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.lt-link-card__info {
  min-width: 0;
}

.lt-link-card__name {
  margin: 0;
  font-family: var(--lt-font-display);
  font-size: 1.05rem;
  font-weight: 700;
}

.lt-link-card__desc {
  margin: 0.3rem 0 0;
  font-size: 0.82rem;
  color: var(--lt-text-secondary);
  line-height: 1.5;
}

.lt-link-card__foot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 1rem;
  background-color: var(--lt-specimen-bg);
  color: var(--lt-specimen-muted);
  font-family: var(--lt-font-mono);
  font-size: 0.64rem;
  letter-spacing: 0.08em;
}

.lt-link-card__url {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 65%;
}

.lt-link-card__go {
  color: var(--lt-accent-amber);
  font-weight: 700;
}

.lt-link-card:hover .lt-link-card__go {
  color: var(--lt-accent-vermilion);
}

.lt-links-prose {
  padding: 1.75rem 1.85rem;
}
</style>
