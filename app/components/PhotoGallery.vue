<template>
  <div class="gallery media" @touchstart.passive="start = $event.touches[0]" @touchend.passive="swipe">
    <button type="button" class="open" :aria-label="'Открыть фото · ' + title" @click="open = true">
      <CardImage :src="images[index]!" :alt="title" />
    </button>
    <template v-if="images.length > 1">
      <button type="button" class="arrow prev" aria-label="Предыдущее фото" @click="step(-1)">‹</button>
      <button type="button" class="arrow next" aria-label="Следующее фото" @click="step(1)">›</button>
      <span aria-live="polite">{{ index + 1 }} / {{ images.length }}</span>
    </template>
    <ImageModal v-if="open" :images="images" :index="index" :title="title" @step="step" @close="open = false" />
  </div>
</template>
<script setup lang="ts">
const props = defineProps<{ images: string[]; title: string }>()
const index = ref(0)
const open = ref(false)
let start: Touch | undefined
watch(() => props.images.join('\n'), () => { index.value = 0 })
function step(delta: number) {
  index.value = (index.value + delta + props.images.length) % props.images.length
}
function swipe(e: TouchEvent) {
  const end = e.changedTouches[0]
  if (!start || !end) return
  const dx = end.clientX - start.clientX
  if (Math.abs(dx) > Math.max(42, Math.abs(end.clientY - start.clientY))) step(dx > 0 ? -1 : 1)
  start = undefined
}
</script>
<style scoped>
.gallery { position: relative; }
.open { position: absolute; inset: 0; width: 100%; height: 100%; padding: 0; border: none; cursor: zoom-in; background: transparent; }
.arrow { position: absolute; top: 50%; transform: translateY(-50%); border: none; background: #ffffffe0; border-radius: 50%; color: var(--deep); width: 36px; height: 36px; font-size: 24px; }
.prev { left: 8px; }
.next { right: 8px; }
span { position: absolute; bottom: 10px; right: 10px; padding: 4px 10px; border-radius: var(--pill); background: #141916bb; color: white; font-size: 12px; pointer-events: none; }
</style>
