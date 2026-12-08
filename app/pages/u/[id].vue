<template>
  <div class="container page">
    <div class="profile-head">
      <span class="avatar"><AppIcon name="leaf" /></span>

      <div class="profile-info">
        <h1>{{ details.name || `Коллекционер #${shortId}` }}</h1>
        <p v-if="loaded">
          {{ countLabel }}
          <template v-if="isOwner"> · это ваш профиль</template>
        </p>
        <p v-if="details.about" class="about">{{ details.about }}</p>
        <div v-if="details.phone || details.email || details.website" class="chips">
          <a v-if="details.phone" class="chip" :href="`tel:${phoneHref}`">
            <AppIcon name="phone" />
            {{ details.phone }}
          </a>
          <a v-if="details.email" class="chip" :href="`mailto:${details.email}`">
            <AppIcon name="mail" />
            {{ details.email }}
          </a>
          <a v-if="details.website" class="chip" :href="websiteHref" target="_blank" rel="noopener noreferrer">
            <AppIcon name="globe" />
            {{ details.website }}
          </a>
        </div>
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
import type { ProfileDetails } from '~/composables/useUserProfile'

const route = useRoute()
const user = useSupabaseUser()
const supabase = useSupabaseClient() as any
const { fetchPublicCollectionsByUser } = useCollections()

const profileId = computed(() => String(route.params.id ?? ''))
const shortId = computed(() => profileId.value.slice(0, 4))

const collections = ref<Collection[]>([])
const details = ref<ProfileDetails>({ name: '', phone: '', email: '', website: '', about: '' })
const loaded = ref(false)

const phoneHref = computed(() => details.value.phone.replace(/[^\d+]/g, ''))

const websiteHref = computed(() => {
  const url = details.value.website
  return /^https?:\/\//i.test(url) ? url : `https://${url}`
})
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

useHead(() => ({ title: `${details.value.name || `Коллекционер #${shortId.value}`} — lil collect` }))

onMounted(async () => {
  const [list, publicDetails] = await Promise.all([
    fetchPublicCollectionsByUser(profileId.value),
    fetchPublicProfile(supabase, profileId.value)
  ])
  collections.value = list
  details.value = publicDetails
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
  border: 0;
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
  border: 0;
  border-radius: 50%;
  color: var(--accent-ink);
}
.avatar .icon { width: 30px; height: 30px; }
.profile-info { flex: 1; min-width: 0; }
.profile-info h1 { font-size: 28px; }
.profile-info p { margin-top: 4px; font-size: 14px; color: var(--text-2); }
.about {
  max-width: 640px;
  margin-top: 10px;
  line-height: 1.7;
  white-space: pre-line;
  overflow-wrap: anywhere;
}
.chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
.chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  border-radius: var(--pill);
  background: var(--surface);
  font-size: 13.5px;
  color: var(--text);
  text-decoration: none;
  overflow-wrap: anywhere;
}
.chip .icon { width: 16px; height: 16px; color: var(--accent-ink); }
.profile-actions { display: flex; flex-wrap: wrap; gap: 8px; }

@media (max-width: 700px) {
  .profile-head { flex-wrap: wrap; padding: 22px; }
  .profile-actions { width: 100%; }
}
</style>
