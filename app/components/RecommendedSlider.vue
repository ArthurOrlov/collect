<template>
  <div
    class="slider"
    @mouseenter="paused = true"
    @mouseleave="paused = false"
    @focusin="paused = true"
    @focusout="paused = false"
  >
    <div ref="viewport" class="viewport">
      <div
        v-if="width > 0"
        class="track"
        :class="{ animated }"
        :style="trackStyle"
        @transitionend.self="finalize"
      >
        <div
          v-for="(c, i) in slides"
          :key="`${c.id}-${i}`"
          class="slide"
          :style="{ width: slideWidth + 'px' }"
        >
          <CollectionCard :collection="c" />
        </div>
      </div>
    </div>

    <template v-if="looping">
      <button type="button" class="nav prev" aria-label="Назад" @click="move(-1)">
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 5-5 5 5 5" /></svg>
      </button>
      <button type="button" class="nav next" aria-label="Вперёд" @click="move(1)">
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 5 5 5-5 5" /></svg>
      </button>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { Collection } from '~/composables/useCollections'

const props = defineProps<{ items: Collection[] }>()

const GAP = 20
const AUTOPLAY_MS = 4500
const TRANSITION_FALLBACK_MS = 700

const viewport = ref<HTMLElement | null>(null)
const width = ref(0)
const index = ref(0)
const animated = ref(false)
const paused = ref(false)

let busy = false
let fallbackTimer: ReturnType<typeof setTimeout> | null = null
let autoplayTimer: ReturnType<typeof setInterval> | null = null
let observer: ResizeObserver | null = null

const perView = computed(() =>
  width.value >= 900 ? 4 : width.value >= 640 ? 3 : width.value >= 420 ? 2 : 1
)
const count = computed(() => props.items.length)
const looping = computed(() => count.value > perView.value)
const slideWidth = computed(() => (width.value - GAP * (perView.value - 1)) / perView.value)

const slides = computed(() => {
  if (!looping.value) return props.items
  const k = perView.value
  return [...props.items.slice(-k), ...props.items, ...props.items.slice(0, k)]
})

const trackStyle = computed(() => ({
  transform: `translateX(${-index.value * (slideWidth.value + GAP)}px)`
}))

const reset = () => {
  if (fallbackTimer) clearTimeout(fallbackTimer)
  busy = false
  animated.value = false
  index.value = looping.value ? perView.value : 0
}

watch([() => props.items, perView, looping], reset, { immediate: true })

function move(dir: 1 | -1) {
  if (!looping.value || busy) return
  busy = true
  animated.value = true
  index.value += dir
  fallbackTimer = setTimeout(finalize, TRANSITION_FALLBACK_MS)
}

function finalize() {
  if (!busy) return
  busy = false
  if (fallbackTimer) clearTimeout(fallbackTimer)
  if (!looping.value) return

  const k = perView.value
  const len = count.value
  let i = index.value

  if (i >= k + len) i -= len
  else if (i < k) i += len

  if (i !== index.value) {
    animated.value = false
    index.value = i
  }
}

onMounted(() => {
  if (!viewport.value) return
  width.value = Math.round(viewport.value.getBoundingClientRect().width)

  observer = new ResizeObserver(([entry]) => {
    if (entry) width.value = Math.round(entry.contentRect.width)
  })
  observer.observe(viewport.value)

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!reducedMotion) {
    autoplayTimer = setInterval(() => {
      if (!paused.value && !document.hidden) move(1)
    }, AUTOPLAY_MS)
  }
})

onBeforeUnmount(() => {
  observer?.disconnect()
  if (autoplayTimer) clearInterval(autoplayTimer)
  if (fallbackTimer) clearTimeout(fallbackTimer)
})
</script>

<style scoped>
.slider {
  position: relative;
}

.viewport {
  overflow: hidden;
  margin: -8px 0 -16px;
  padding: 8px 0 16px;
}

.track {
  display: flex;
  gap: 20px;
  will-change: transform;
}
.track.animated {
  transition: transform .45s ease;
}

.slide {
  flex: 0 0 auto;
}

.nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--surface);
  border: 1px solid var(--border-strong);
  border-radius: 50%;
  color: var(--text);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: background .15s, border-color .15s;
}
.nav:hover { background: var(--surface-muted); border-color: var(--text-3); }
.nav svg { width: 18px; height: 18px; }
.prev { left: 8px; }
.next { right: 8px; }
</style>
