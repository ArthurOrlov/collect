<template>
  <button
    type="button" class="like" :class="{ selected: state?.liked }"
    :aria-pressed="state?.liked" :aria-label="label" :title="label"
    :disabled="owner || pending || !state" @click="toggle"
  >
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path d="M12 21 3.8 13C-2 7 6.5-.9 12 5.6 17.5-.9 26 7 20.2 13Z"
        :fill="state?.liked ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" />
    </svg>
    {{ state?.count ?? '–' }}
    <span v-if="failed" role="alert">Не удалось сохранить лайк</span>
  </button>
</template>

<script setup lang="ts">
import type { Collection } from '~/composables/useCollections'

const props = defineProps<{ collection: Collection }>()
const user = useLayeroUser()
const route = useRoute()
const { state, pending, setLiked } = useCollectionLike(() => props.collection.id)
const owner = computed(() => user.value?.id === props.collection.user_id)
const failed = ref(false)
const label = computed(() => {
  const action = owner.value ? 'Лайки' : state.value?.liked ? 'Снять лайк' : 'Поставить лайк'
  return action + ' · ' + (state.value?.count ?? '…')
})

async function toggle() {
  if (!user.value) return navigateTo({ path: '/login', query: { next: route.fullPath } })
  if (!state.value || owner.value || pending.value) return
  failed.value = false
  if (!await setLiked(!state.value.liked)) {
    failed.value = true
    setTimeout(() => { failed.value = false }, 3000)
  }
}
</script>

<style scoped>
.like {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 0 12px;
  height: 38px;
  border: 1px solid var(--border, #eee);
  border-radius: var(--pill);
  background: var(--surface);
  color: var(--text-2);
  font-size: 14px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.like:disabled { cursor: default; }
.like.selected, .like:hover:enabled { color: #b83350; background: #fff3f5; }
.like span { position: absolute; top: 100%; right: 0; width: 145px; background: var(--surface); padding: 6px; font-size: 12px; }
</style>
