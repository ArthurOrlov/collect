<template>
  <div class="favorite">
    <button
      type="button" class="btn btn-secondary" :class="{ compact, saved }"
      :disabled="!!pending[collection.id] || status === 'loading'"
      :aria-label="label" :title="label" :aria-pressed="saved" @click="handleClick"
    >
      <svg v-if="compact" width="18" height="20" viewBox="0 0 18 20" aria-hidden="true">
        <path d="M3 18V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v14l-6-4.5Z"
          stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" :fill="saved ? 'currentColor' : 'none'" />
      </svg>
      <template v-else>{{ label }}</template>
    </button>
    <span v-if="failed" role="alert">Не удалось обновить избранное. Попробуйте ещё раз.</span>
  </div>
</template>

<script setup lang="ts">
import type { Collection } from '~/composables/useCollections'

const props = defineProps<{ collection: Collection; compact?: boolean }>()
const user = useLayeroUser()
const route = useRoute()
const { savedIds, pending, status, load, toggle } = useFavorites()
const saved = computed(() => savedIds.value.has(props.collection.id))
const label = computed(() => saved.value ? 'Убрать из избранного' : 'В избранное')
const failed = ref(false)

onMounted(() => load())
watch(() => user.value?.id, () => load())

async function handleClick() {
  if (!user.value) return navigateTo({ path: '/login', query: { next: route.fullPath } })
  failed.value = false
  if (status.value !== 'ready') await load(true)
  failed.value = !await toggle(props.collection)
}
</script>

<style scoped>
.favorite { position: relative; }
.compact {
  width: 38px;
  height: 38px;
  padding: 0;
  border-radius: 50%;
  background: var(--surface);
  box-shadow: 0 2px 8px #0001;
}
.saved { color: var(--accent-ink); background: var(--accent-soft); }
[role="alert"] {
  position: absolute;
  z-index: 1;
  top: 100%;
  left: 0;
  width: 180px;
  padding: 8px;
  font-size: 13px;
  background: var(--surface);
  color: var(--danger);
  border-radius: var(--radius);
}
</style>
