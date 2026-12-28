<template>
  <div class="container page">
    <img v-if="stats?.cover_url" class="profile-cover" :src="stats.cover_url" alt="Обложка профиля" />
    <div class="profile-head">
      <span class="avatar">
        <ProfileAvatar :file="details.avatar_file" />
      </span>

      <div class="profile-info">
        <h1>{{ details.name || `Коллекционер #${shortId}` }}</h1>
        <p v-if="stats?.username">@{{ stats.username }}</p>
        <p>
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
          <a v-if="details.website" class="chip" :href="websiteHref" target="_blank" rel="ugc noopener noreferrer">
            <AppIcon name="globe" />
            {{ details.website }}
          </a>
        </div>
      </div>

      <div class="profile-actions">
        <NuxtLink v-if="isOwner" to="/my" class="btn btn-secondary">Мои коллекции</NuxtLink>
        <button v-else-if="stats" type="button" class="btn btn-secondary" :disabled="pending" :aria-pressed="stats.subscribed" @click="toggleFollow">
          {{ stats.subscribed ? 'Отписаться' : 'Подписаться' }}
        </button>
        <p v-if="failed" class="form-error" role="alert">Не удалось изменить подписку.</p>
        <button type="button" class="btn btn-primary" @click="showShare = true">
          <AppIcon name="share" />
          Поделиться
        </button>
      </div>
    </div>

    <CollectorStats v-if="stats" :stats="stats" :collections="collections.length" />
    <section v-if="pinned" class="pinned">
      <h2 class="section-title">Закреплённая коллекция</h2>
      <div class="grid"><CollectionCard :collection="pinned" /></div>
    </section>
    <div v-if="collections.length === 0" class="empty">
      У этого коллекционера пока нет публичных коллекций.
    </div>

    <div v-else-if="otherCollections.length" class="grid">
      <CollectionCard
        v-for="c in otherCollections"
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

definePageMeta({ alias: ['/@:id'] })
const route = useRoute()
const byName = route.path.startsWith('/@')
const { summary, follow } = useCollector()
const user = useLayeroUser()
const db = useLayeroData()
const { fetchPublicCollectionsByUser } = useCollections()

const profileId = ref('')
const shortId = computed(() => profileId.value.slice(0, 4))

const collections = ref<Collection[]>([])
const details = ref<ProfileDetails>({ avatar_file: '', name: '', phone: '', email: '', website: '', about: '' })

const phoneHref = computed(() => details.value.phone.replace(/[^\d+]/g, ''))

const websiteHref = computed(() => {
  const url = details.value.website
  return /^https?:\/\//i.test(url) ? url : `https://${url}`
})
const showShare = ref(false)

const isOwner = computed(() => {
  const id = user.value?.id
  return !!id && id === profileId.value
})

const profileUrl = computed(() =>
  import.meta.client ? window.location.origin + collectorPath(profileId.value, stats.value?.username) : ''
)

const countLabel = computed(() => {
  const n = collections.value.length
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return `${n} публичная коллекция`
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return `${n} публичные коллекции`
  return `${n} публичных коллекций`
})

const profile = await usePublicRecord('profile', async key => {
  const stats = byName ? await summary(null, key) : await summary(key)
  if (byName && !stats) return null
  const id = stats?.id ?? key
  const [list, publicDetails] = await Promise.all([
    fetchPublicCollectionsByUser(id),
    fetchPublicProfile(db, id)
  ])
  return publicDetails || list.length ? { id, list, publicDetails, stats } : null
})
profileId.value = profile.id
const stats = ref(profile.stats)
const pinned = computed(() => collections.value.find(c => c.id === stats.value?.pinned_collection_id))
const otherCollections = computed(() => collections.value.filter(c => c !== pinned.value))
const pending = ref(false)
const failed = ref(false)
async function toggleFollow() {
  if (!user.value) return navigateTo({ path: '/login', query: { next: route.fullPath } })
  if (!stats.value || pending.value || isOwner.value) return
  pending.value = true
  failed.value = false
  try {
    stats.value = await follow(profileId.value, !stats.value.subscribed)
  } catch {
    failed.value = true
  } finally {
    pending.value = false
  }
}
collections.value = profile.list
if (profile.publicDetails) details.value = profile.publicDetails

usePageSeo(() => {
  const person = details.value.name || 'Коллекционер #' + shortId.value
  return {
    type: 'ProfilePage',
    path: collectorPath(profileId.value, stats.value?.username),
    person,
    title: person + ' — lil collect',
    description: details.value.about || person + ' · ' + countLabel.value + ' на lil collect. ' + collections.value.slice(0, 3).map(c => c.title).join(', '),
    image: stats.value?.cover_url || collections.value.find(c => c.image_url)?.image_url,
    noindex: !collections.value.length
  }
})
</script>

<style scoped>
.profile-cover { display: block; width: 100%; aspect-ratio: 4 / 1; object-fit: cover; border-radius: var(--radius-xl); margin-bottom: 16px; }
.pinned { margin-bottom: 32px; }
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
