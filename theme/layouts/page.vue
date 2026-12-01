<script setup lang="ts">
import { useFrontmatter } from 'valaxy'

const frontmatter = useFrontmatter()
</script>

<template>
  <LtLayoutShell>
    <div class="lt-container">
      <header class="lt-dossier-head lt-console-panel lt-crosshair">
        <div class="lt-dossier-head__top">
          <span>OFFICIAL DOSSIER // 独立档案文件</span>
          <span>CLEARANCE // PUBLIC</span>
        </div>
        <h1
          class="lt-dossier-head__title lt-echo-title"
          :data-echo="String(frontmatter.title || 'DOSSIER')"
        >
          {{ frontmatter.title || 'DOSSIER' }}
        </h1>
        <p v-if="frontmatter.description" class="lt-dossier-head__sub">
          {{ frontmatter.description }}
        </p>
        <LtMissionStripe thickness="4px" />
      </header>

      <article class="lt-dossier-body lt-paper-panel lt-crosshair">
        <div class="lt-prose markdown-body">
          <RouterView />
        </div>
      </article>
    </div>
  </LtLayoutShell>
</template>

<style scoped>
.lt-dossier-head {
  margin-bottom: 1.5rem;
  overflow: hidden;
}

.lt-dossier-head__top {
  display: flex;
  justify-content: space-between;
  padding: 0.7rem 1.4rem;
  border-bottom: 1px solid rgba(236, 229, 214, 0.16);
  font-family: var(--lt-font-mono);
  font-size: 0.66rem;
  letter-spacing: 0.12em;
  color: var(--lt-accent-amber);
}

.lt-dossier-head__title {
  margin: 1.2rem 1.4rem 0;
  font-size: clamp(2rem, 4vw, 2.9rem);
  color: var(--lt-text-on-console);
}

.lt-dossier-head__sub {
  margin: 0.55rem 1.4rem 1.35rem;
  font-size: 0.92rem;
  color: var(--lt-text-on-console-muted);
}

.lt-dossier-body {
  padding: 2rem 1.8rem;
}

@media (min-width: 768px) {
  .lt-dossier-body {
    padding: 2.4rem 2.8rem;
  }
}
</style>
