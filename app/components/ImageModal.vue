<template>
  <dialog ref="dialog" :aria-label="title" @close="$emit('close')" @click.self="dialog?.close()"
    @keydown.left.prevent="$emit('step', -1)" @keydown.right.prevent="$emit('step', 1)">
    <img :src="images[index]" :alt="title" />
    <button class="close" type="button" aria-label="Закрыть" autofocus @click="dialog?.close()">×</button>
    <template v-if="images.length > 1">
      <button class="prev" type="button" aria-label="Предыдущее фото" @click="$emit('step', -1)">‹</button>
      <button class="next" type="button" aria-label="Следующее фото" @click="$emit('step', 1)">›</button>
    </template>
    <p aria-live="polite">{{ title }} · {{ index + 1 }} / {{ images.length }}</p>
  </dialog>
</template>
<script setup lang="ts">
defineProps<{ images: string[]; index: number; title: string }>()
defineEmits<{ close: []; step: [delta: number] }>()
const dialog = ref<HTMLDialogElement>()
onMounted(() => dialog.value?.showModal())
</script>
<style scoped>
:global(body:has(dialog[open])) { overflow: hidden; }
dialog { position: fixed; inset: 0; width: 100%; height: 100%; max-width: none; max-height: none; padding: 0; border: none; background: #101512f7; color: white; }
dialog[open] { display: grid; place-items: center; }
dialog img { width: auto; height: auto; max-width: 100%; max-height: calc(100dvh - 116px); object-fit: contain; }
button { position: absolute; border: none; background: #ffffffdf; color: #17241a; border-radius: 50%; width: 44px; height: 44px; font-size: 28px; line-height: 1; }
.close { top: 12px; right: 12px; }
.prev { left: 12px; }
.next { right: 12px; }
p { position: absolute; bottom: 20px; max-width: 94%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
</style>
