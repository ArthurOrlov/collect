<template>
  <div class="container page my">
    <ProfileSection />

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
        v-for="c in collections"
        :key="c.id"
        :collection="c"
      />
    </div>

    <section class="recommended">
      <h2 class="section-title">Рекомендуемые коллекции</h2>

      <TagFilter v-model="selectedPath" :collections="recommended" />

      <div v-if="slides.length === 0" class="empty">
        {{ selectedPath.length ? 'В этой категории пока нет коллекций' : 'Пока нет рекомендуемых коллекций' }}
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
import type { Collection } from '~/composables/useCollections'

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

const showForm = ref(false)
const showLimitModal = ref(false)
const showShare = ref(false)
const saving = ref(false)

const MAX_SLIDES = 20

const selectedPath = ref<string[]>([])
const slides = ref<Collection[]>([])

const userId = computed<string | null>(() => user.value?.id ?? null)

const profileUrl = computed(() =>
  import.meta.client && userId.value ? `${window.location.origin}/u/${userId.value}` : ''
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

function reshuffle() {
  const prefix = selectedPath.value
  const pool = prefix.length
    ? recommended.value.filter(c => (c.tags ?? []).some(t => matchesPrefix(t, prefix)))
    : recommended.value
  const mine = collections.value.flatMap(c => (c.tags ?? []).map(t => tagSegments(canonicalTag(t))).filter(s => s.length))
  const score = (c: Collection) => Math.max(0, ...(c.tags ?? []).map(t => relatedness(t, mine)))
  const ranked = shuffle(pool)
    .map(c => ({ c, s: score(c) }))
    .sort((a, b) => b.s - a.s)
    .map(x => x.c)
  slides.value = ranked.slice(0, MAX_SLIDES)
}

watch([recommended, collections, selectedPath], reshuffle)

onMounted(async () => {
  canViewUsers().then(allowed => { canViewDirectory.value = allowed })
  canEditNews().then(allowed => { isEditor.value = allowed })
  await Promise.all([
    fetchProfile(),
    fetchCollections(),
    fetchRecommendedCollections()
  ])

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
