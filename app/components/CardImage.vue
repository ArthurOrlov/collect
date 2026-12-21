<template>
  <img :src="failed ? src : preview" :alt="alt" loading="lazy" decoding="async" @error="failed = true" />
</template>

<script setup lang="ts">
const props = defineProps<{ src: string; alt: string }>()
const failed = ref(false)
const preview = computed(() => props.src.replace(
  /(\/collection-images\/[\da-f-]{36})\.full\.[a-z0-9]+$/, '$1.webp'
))
watch(() => props.src, () => { failed.value = false })
</script>
