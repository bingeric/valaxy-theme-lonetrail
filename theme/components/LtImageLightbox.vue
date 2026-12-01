<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { useLightbox } from '../composables'

const { isOpen, currentImage, lightboxImages, lightboxActiveIndex, closeLightbox, nextImage, prevImage } = useLightbox()

function onKeydown(e: KeyboardEvent) {
  if (!isOpen.value)
    return
  if (e.key === 'Escape')
    closeLightbox()
  else if (e.key === 'ArrowRight')
    nextImage()
  else if (e.key === 'ArrowLeft')
    prevImage()
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="lt-fade">
      <div
        v-if="isOpen && currentImage"
        class="lt-lightbox"
        role="dialog"
        aria-modal="true"
        aria-label="Optical Film Lightbox"
        @click.self="closeLightbox"
      >
        <div class="lt-lightbox__frame">
          <div class="lt-lightbox__header">
            <span class="lt-lightbox__id">
              OPTICAL SPECIMEN // FIG.{{ String(lightboxActiveIndex + 1).padStart(2, '0') }} / {{ String(lightboxImages.length).padStart(2, '0') }}
            </span>
            <div class="lt-lightbox__actions">
              <button
                v-if="lightboxImages.length > 1"
                type="button"
                class="lt-lightbox__btn"
                @click="prevImage"
              >
                &lt;&lt; PREV
              </button>
              <button
                v-if="lightboxImages.length > 1"
                type="button"
                class="lt-lightbox__btn"
                @click="nextImage"
              >
                NEXT &gt;&gt;
              </button>
              <button type="button" class="lt-lightbox__btn lt-lightbox__btn--close" @click="closeLightbox">
                CLOSE [ESC]
              </button>
            </div>
          </div>

          <div class="lt-lightbox__stage">
            <img :src="currentImage.src" :alt="currentImage.alt" class="lt-lightbox__img">
          </div>

          <div class="lt-lightbox__caption">
            <span>CAPTION // {{ currentImage.alt || 'UNTITLED ARCHIVAL PLATE' }}</span>
            <span>RHINE OPTICAL VIEWER</span>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.lt-lightbox {
  position: fixed;
  inset: 0;
  z-index: 220;
  background-color: rgba(10, 12, 16, 0.88);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
}

.lt-lightbox__frame {
  max-width: 92vw;
  max-height: 90vh;
  background-color: #12151b;
  border: 1px solid rgba(236, 229, 214, 0.34);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.lt-lightbox__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.6rem 1rem;
  border-bottom: 1px solid rgba(236, 229, 214, 0.2);
  font-family: var(--lt-font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.12em;
  color: #ece5d6;
}

.lt-lightbox__actions {
  display: flex;
  gap: 0.45rem;
}

.lt-lightbox__btn {
  background: transparent;
  border: 1px solid rgba(236, 229, 214, 0.3);
  color: #ece5d6;
  font-family: var(--lt-font-mono);
  font-size: 0.64rem;
  letter-spacing: 0.08em;
  padding: 0.25rem 0.55rem;
  cursor: pointer;
}

.lt-lightbox__btn:hover,
.lt-lightbox__btn--close:hover {
  background-color: var(--lt-accent-vermilion);
  border-color: var(--lt-accent-vermilion);
}

.lt-lightbox__stage {
  padding: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: auto;
  background-color: #0b0d11;
}

.lt-lightbox__img {
  max-width: 84vw;
  max-height: 70vh;
  object-fit: contain;
  border: 1px solid rgba(236, 229, 214, 0.22);
}

.lt-lightbox__caption {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.55rem 1rem;
  border-top: 1px solid rgba(236, 229, 214, 0.2);
  font-family: var(--lt-font-mono);
  font-size: 0.66rem;
  letter-spacing: 0.1em;
  color: #9ba3b0;
}

.lt-fade-enter-active,
.lt-fade-leave-active {
  transition: opacity 160ms var(--lt-ease-mech);
}

.lt-fade-enter-from,
.lt-fade-leave-to {
  opacity: 0;
}
</style>
