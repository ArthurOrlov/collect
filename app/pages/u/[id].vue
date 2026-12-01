<template>
  <div class="container page">
    <div class="profile-head">
      <span class="avatar"><AppIcon name="leaf" /></span>

      <div class="profile-info">
        <h1>Коллекционер #{{ shortId }}</h1>
        <p v-if="loaded">
          {{ countLabel }}
          <template v-if="isOwner"> · это ваш профиль</template>
        </p>
      </div>

      <div class="profile-actions">
        <NuxtLink v-if="isOwner" to="/my" class="btn btn-secondary">Мои коллекции</NuxtLink>
        <button type="button" class="btn btn-primary" @click="showShare = true">
          <AppIcon name="share" />
          Поделиться
        </button>
      </div>
    </div>

    <div v-if="!loaded" class="empty">Загрузка...</div>

    <div v-else-if="collections.length === 0" class="empty">
      У этого коллекционера пока нет публичных коллекций.
    </div>

    <div v-else class="grid">
      <CollectionCard
        v-for="c in collections"
        :key="c.id"
        :collection="c"
      />
    </div>

    <ShareModal
      v-if="showShare && profileUrl"
      :url="profileUrl"
      @close="showShare = false"
    />
  </div>
</template>

<script setup lang="ts">
import type { Collection } from '~/composables/useCollections'

const route = useRoute()
const user = useSupabaseUser()
const { fetchPublicCollectionsByUser } = useCollections()

const profileId = computed(() => String(route.params.id ?? ''))
const shortId = computed(() => profileId.value.slice(0, 4))

const collections = ref<Collection[]>([])
const loaded = ref(false)
const showShare = ref(false)

const isOwner = computed(() => {
  const id = (user.value as any)?.sub ?? (user.value as any)?.id
  return !!id && id === profileId.value
})

const profileUrl = computed(() =>
  import.meta.client ? `${window.location.origin}/u/${profileId.value}` : ''
)

const countLabel = computed(() => {
  const n = collections.value.length
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return `${n} публичная коллекция`
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return `${n} публичные коллекции`
  return `${n} публичных коллекций`
})

useHead(() => ({ title: `Коллекционер #${shortId.value} — lil collect` }))

onMounted(async () => {
  collections.value = await fetchPublicCollectionsByUser(profileId.value)
  loaded.value = true
})
</script>

<style scoped>
.profile-head {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 36px;
  padding: 28px;
  background: var(--accent-soft);
  border: 1px solid var(--border);
  border-radius: var(--radius-xl);
}
.avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 68px;
  height: 68px;
  background: var(--surface);
  border: 1px solid var(--border-strong);
  border-radius: 50%;
  color: var(--accent);
}
.avatar .icon { width: 30px; height: 30px; }
.profile-info { flex: 1; min-width: 0; }
.profile-info h1 { font-size: 28px; }
.profile-info p { margin-top: 4px; font-size: 14px; color: var(--text-2); }
.profile-actions { display: flex; flex-wrap: wrap; gap: 8px; }

@media (max-width: 700px) {
  .profile-head { flex-wrap: wrap; padding: 22px; }
  .profile-actions { width: 100%; }
}
</style>
