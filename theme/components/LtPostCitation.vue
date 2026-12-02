<script setup lang="ts">
import { useFrontmatter, useSiteConfig } from 'valaxy'
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useLoneTrailConfig } from '../composables'

const props = defineProps<{
  docCode?: string
}>()

const siteConfig = useSiteConfig()
const frontmatter = useFrontmatter()
const config = useLoneTrailConfig()
const route = useRoute()

const copied = ref(false)
const clientHref = ref('')

function syncClientHref() {
  if (typeof window !== 'undefined' && window.location?.href)
    clientHref.value = window.location.href.split('#')[0]
}

onMounted(syncClientHref)
watch(() => route.path, syncClientHref)

const permalink = computed(() => {
  if (clientHref.value)
    return clientHref.value
  const base = (siteConfig.value.url || 'https://lonetrail.example.com').replace(/\/$/, '')
  return `${base}${route.path}`
})

function copyPermalink() {
  if (typeof navigator === 'undefined' || !navigator.clipboard)
    return
  navigator.clipboard.writeText(permalink.value).then(() => {
    copied.value = true
    window.setTimeout(() => {
      copied.value = false
    }, 1800)
  }).catch(() => {})
}
</script>

<template>
  <section
    v-if="config.citation.enabled !== false"
    class="lt-citation"
    aria-label="Archival Citation and License"
  >
    <div class="lt-citation__head">
      <span class="lt-citation__title">
        <span class="lt-diamond lt-diamond--solid" />
        <span>ARCHIVAL CITATION // 档案版权与引用</span>
      </span>
      <button type="button" class="lt-citation__copy" :class="{ 'is-copied': copied }" @click="copyPermalink">
        {{ copied ? 'COPIED // 已复制' : 'COPY LINK // 复制链接' }}
      </button>
    </div>

    <div class="lt-citation__grid">
      <div class="lt-citation__cell">
        <span class="lt-citation__k">DOCUMENT // 标题</span>
        <span class="lt-citation__v">{{ frontmatter.title || 'UNTITLED' }}</span>
      </div>
      <div class="lt-citation__cell">
        <span class="lt-citation__k">OPERATOR // 作者</span>
        <span class="lt-citation__v">{{ siteConfig.author?.name || siteConfig.title }}</span>
      </div>
      <div class="lt-citation__cell">
        <span class="lt-citation__k">SERIAL // 编号</span>
        <span class="lt-citation__v">{{ props.docCode || 'DOC.01' }}</span>
      </div>
      <div class="lt-citation__cell">
        <span class="lt-citation__k">LICENSE // 许可协议</span>
        <a
          v-if="config.citation.licenseUrl"
          :href="config.citation.licenseUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="lt-citation__v lt-citation__link"
        >
          {{ config.citation.license || 'CC BY-NC-SA 4.0' }}
        </a>
        <span v-else class="lt-citation__v">{{ config.citation.license || 'CC BY-NC-SA 4.0' }}</span>
      </div>
    </div>

    <div class="lt-citation__url">
      <span>PERMALINK // {{ permalink }}</span>
    </div>
  </section>
</template>

<style scoped>
.lt-citation {
  margin-top: 2rem;
  border: 1px solid var(--lt-border-strong);
  background-color: var(--lt-bg-paper-alt);
  overflow: hidden;
}

.lt-citation__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
  padding: 0.55rem 1rem;
  background-color: var(--lt-specimen-bg);
  color: var(--lt-specimen-text);
  border-bottom: 1px solid var(--lt-border-strong);
  font-family: var(--lt-font-mono);
  font-size: 0.66rem;
  letter-spacing: 0.11em;
}

.lt-citation__title {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
}

.lt-citation__title .lt-diamond {
  color: var(--lt-accent-vermilion);
}

.lt-citation__copy {
  background: transparent;
  border: 1px solid rgba(236, 229, 214, 0.34);
  color: var(--lt-specimen-text);
  font-family: var(--lt-font-mono);
  font-size: 0.62rem;
  letter-spacing: 0.08em;
  padding: 0.2rem 0.55rem;
  cursor: pointer;
  transition: background-color 150ms var(--lt-ease-mech), border-color 150ms var(--lt-ease-mech);
}

.lt-citation__copy:hover {
  background-color: var(--lt-accent-vermilion);
  border-color: var(--lt-accent-vermilion);
}

.lt-citation__copy.is-copied {
  background-color: #7a7f4e;
  border-color: #7a7f4e;
  color: #f6f2e7;
}

.lt-citation__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

@media (min-width: 768px) {
  .lt-citation__grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.lt-citation__cell {
  padding: 0.68rem 0.9rem;
  border-right: 1px solid var(--lt-border-hairline);
  border-bottom: 1px solid var(--lt-border-hairline);
  min-width: 0;
}

.lt-citation__cell:last-child {
  border-right: none;
}

.lt-citation__k {
  display: block;
  font-family: var(--lt-font-mono);
  font-size: 0.58rem;
  letter-spacing: 0.1em;
  color: var(--lt-text-muted);
  margin-bottom: 0.2rem;
}

.lt-citation__v {
  display: block;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--lt-text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.lt-citation__link {
  color: var(--lt-accent-vermilion);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.lt-citation__url {
  padding: 0.45rem 0.9rem;
  font-family: var(--lt-font-mono);
  font-size: 0.62rem;
  letter-spacing: 0.06em;
  color: var(--lt-text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
