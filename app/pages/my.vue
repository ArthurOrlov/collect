<template>
  <div class="container page my">
    <ProfileSection :extra-tags="customTags" :collections="collections" @interests="interests = $event" @settings="settings = $event" />

    <div class="page-header">
      <div>
        <h1>Мои коллекции</h1>
        <p class="page-sub">Всё, что вы собираете, в одном месте</p>
      </div>

      <div class="profile-head-actions">
        <div class="beta-alert">
          На момент бета-тестирования максимальное количество коллекций ограничено тремя штуками.
        </div>
        <div class="page-actions">
          <NuxtLink v-if="canViewDirectory" class="btn btn-secondary" to="/admin">Пользователи</NuxtLink>
          <NuxtLink class="btn btn-secondary" to="/favorites">Избранное</NuxtLink>
          <button type="button" class="btn btn-secondary" @click="showShare = true">
            <AppIcon name="share" />
            Поделиться профилем
          </button>
          <button type="button" class="btn btn-primary" @click="handleAddClick">
            <AppIcon name="plus" />
            Добавить коллекцию
          </button>
        </div>
      </div>
    </div>

    <div v-if="collections.length === 0" class="empty">
      Пока нет коллекций. Создайте первую.
      <div>
        <button type="button" class="btn btn-primary" @click="handleAddClick">Создать коллекцию</button>
      </div>
    </div>

    <div v-else class="grid">
      <CollectionCard
        v-for="c in displayedCollections"
        :key="c.id"
        :collection="c"
      />
    </div>

    <section class="recommended">
      <h2 class="section-title">Рекомендуемые коллекции</h2>

      <TagFilter v-model="selectedPath" :collections="matches" />

      <div v-if="!ready" class="empty">Подбираем коллекции…</div>
      <div v-else-if="slides.length === 0" class="empty">
        {{ preferences.length ? 'Пока нет других коллекций с такими тегами.' : 'Добавьте теги к своим коллекциям или выберите «Интересующие меня вещи» в профиле.' }}
      </div>

      <RecommendedSlider v-else :items="slides" />
    </section>

    <section class="news">
      <div class="news-heading">
        <h2 class="section-title">Новости</h2>
        <NuxtLink v-if="isEditor" class="btn btn-secondary" to="/admin/news">Управление новостями</NuxtLink>
      </div>
      <NewsFeed />
    </section>

    <CollectionForm
      v-if="showForm"
      :saving="saving"
      :extra-tags="customTags"
      @close="showForm = false"
      @save="onSave"
    />

    <LimitModal
      v-if="showLimitModal"
      text="В вашем аккаунте можно создать не более 3 коллекций."
      @close="showLimitModal = false"
    />

    <ShareModal
      v-if="showShare && profileUrl"
      :url="profileUrl"
      @close="showShare = false"
    />
  </div>
</template>

<script setup lang="ts">
useSeoMeta({ title: 'Мои коллекции — lil collect', robots: 'noindex, nofollow' })

const route = useRoute()
const router = useRouter()
const user = useLayeroUser()
const { canEditNews } = useNewsEditor()
const isEditor = ref(false)
const { canViewUsers } = useUserDirectory()
const canViewDirectory = ref(false)
const { collections, recommended, addCollection, fetchCollections, fetchRecommendedCollections } = useCollections()
const { isPremium, fetchProfile } = useUserProfile()
const interests = ref<string[]>([])
const settings = ref<import('~/composables/useCollector').CollectorSettings>()
const displayedCollections = computed(() => {
  const pin = settings.value?.pinned_collection_id
  return [...collections.value].sort((a, b) => Number(b.id === pin) - Number(a.id === pin))
})

const showForm = ref(false)
const showLimitModal = ref(false)
const showShare = ref(false)
const saving = ref(false)

const MAX_SLIDES = 20

const selectedPath = ref<string[]>([])
const ready = ref(false)

const userId = computed<string | null>(() => user.value?.id ?? null)

const profileUrl = computed(() =>
  import.meta.client && userId.value ? window.location.origin + collectorPath(userId.value, settings.value?.username) : ''
)

const customTags = computed(() =>
  rankTags([...recommended.value.map(c => c.tags), ...collections.value.map(c => c.tags)])
    .filter(t => !isTaxonomyTag(t))
)

function shuffle<T>(list: T[]): T[] {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j]!, a[i]!]
  }
  return a
}

const preferences = computed(() =>
  rankTags([interests.value, ...collections.value.map(c => c.tags)]).map(tagSegments)
)

const matches = computed(() => {
  if (!preferences.value.length) return []
  return shuffle(recommended.value)
    .map(collection => ({
      collection,
      score: countMatchingTags(collection.tags ?? [], preferences.value)
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ collection }) => collection)
})

watch(matches, () => { selectedPath.value = [] })

const slides = computed(() => {
  const prefix = selectedPath.value
  const pool = prefix.length
    ? matches.value.filter(c => c.tags.some(t => matchesPrefix(t, prefix)))
    : matches.value
  return pool.slice(0, MAX_SLIDES)
})

onMounted(async () => {
  canViewUsers().then(allowed => { canViewDirectory.value = allowed })
  canEditNews().then(allowed => { isEditor.value = allowed })
  await Promise.all([
    fetchProfile(),
    fetchCollections(),
    fetchRecommendedCollections('all')
  ])
  ready.value = true

  if (route.query.new) {
    await router.replace({ query: {} })
    handleAddClick()
  }
})

const handleAddClick = () => {
  if (!isPremium.value && collections.value.length >= 3) {
    showLimitModal.value = true
    return
  }
  showForm.value = true
}

const onSave = async (data: {
  title: string
  description: string
  imageFile: File | null
  isPublic: boolean
  tags: string[]
}) => {
  if (saving.value) return
  saving.value = true
  try {
    await addCollection(data)
    showForm.value = false
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.my { position: relative; overflow-x: clip; }
.my::before {
  content: '';
  position: absolute;
  top: -140px;
  left: -120px;
  width: 560px;
  height: 560px;
  background: radial-gradient(closest-side, rgba(246, 185, 140, 0.2), rgba(246, 185, 140, 0));
  pointer-events: none;
}
.my > :not(.modal-overlay) { position: relative; }
.my .page-header { margin-bottom: 32px; }
.my .page-header h1 { font-size: 38px; }
.page-sub {
  margin-top: 6px;
  font-size: 14px;
  color: var(--text-2);
}
.profile-head-actions {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 12px;
}
.page-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.beta-alert {
  max-width: 280px;
  padding: 8px 12px;
  font-size: 12px;
  line-height: 1.5;
  color: #a33a2a;
  background: rgba(255, 235, 230, 0.75);
  border: 1px solid rgba(200, 80, 60, 0.35);
  border-radius: var(--radius);
  text-align: right;
}
.news-heading { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-bottom: 20px; }
.news-heading .section-title { flex: 1; margin: 0; }
.recommended,
.news {
  margin-top: 88px;
}
</style>
