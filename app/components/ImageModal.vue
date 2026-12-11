<template>
  <div class="overlay" @click="$emit('close')" @keydown.esc="$emit('close')">
    <img
      :src="finalUrl"
      alt="Фото"
      class="full-image"
      @click.stop
    />
    <button type="button" class="close-btn" aria-label="Закрыть" @click="$emit('close')">✕</button>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ imageUrl: string }>()
defineEmits<{ close: [] }>()

const finalUrl = computed(() => {
  return props.imageUrl.replace('/object/public/', '/render/image/public/') + '?width=1920&quality=100'
})
</script>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  z-index: 300;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(245, 248, 243, 0.96);
  cursor: zoom-out;
}
.full-image {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: var(--radius);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
  cursor: default;
}
.close-btn {
  position: absolute;
  top: 20px;
  right: 20px;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--surface);
  border: 1px solid var(--border-strong);
  border-radius: 50%;
  font-size: 13px;
  color: var(--text-2);
  transition: background .15s;
}
.close-btn:hover { background: var(--surface-muted); }
</style>