<template>
  <img v-if="src && !failed" :src="src" alt="" @error="failed = true" />
  <template v-else-if="initial">{{ initial }}</template>
  <AppIcon v-else name="leaf" />
</template>

<script setup lang="ts">
const props = defineProps<{ file: string; preview?: string; initial?: string }>()
const base = useRuntimeConfig().public.layeroUrl.replace(/\/$/, '')
const src = computed(() => props.preview || (/^[\da-f-]{36}\.(webp|png)$/.test(props.file)
  ? `${base}/storage/v1/object/public/collection-images/${props.file}` : ''))
const failed = ref(false)
watch(src, () => { failed.value = false })
</script>

<style scoped>
img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; }
.icon { width: 30px; height: 30px; }
</style>
