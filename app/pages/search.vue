<template>
  <div class="container page">
    <div class="page-header">
      <div>
        <h1>Поиск коллекций</h1>
        <p class="page-sub">Ищите по названию, тегам и описанию. Выберите тег, чтобы уточнить поиск.</p>
      </div>
    </div>

    <div class="search" role="search">
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">
        <circle cx="9" cy="9" r="5.5" />
        <path d="m13.5 13.5 3.5 3.5" />
      </svg>
      <input v-model="query" type="search" aria-label="Поиск коллекций" placeholder="Найти коллекцию" />
    </div>

    <TagFilter v-model="selectedPath" :collections="all" />

    <p v-if="all.length" class="found" role="status">
      {{ selectedPath.length ? `По тегу «${selectedPath.join(' › ')}»` : terms.length ? 'Найдено коллекций' : 'Все публичные коллекции' }}:
      {{ results.length }}
    </p>

    <div v-if="all.length === 0" class="empty">Пока нет публичных коллекций.</div>

    <div v-else-if="results.length === 0" class="empty">
      По вашему запросу ничего не нашлось.
      <button type="button" class="btn btn-secondary" @click="resetSearch">Показать все</button>
    </div>

    <div v-else class="grid">
      <CollectionCard v-for="c in results" :key="c.id" :collection="c" />
    </div>
  </div>
</template>

<script setup lang="ts">
const { recommended, fetchRecommendedCollections } = useCollections()

usePageSeo(() => ({
  type: 'CollectionPage',
  title: 'Каталог публичных коллекций по темам — lil collect',
  description: 'Смотрите коллекции участников lil collect. Выберите тему или тег, чтобы найти интересные предметы, фотографии и профили коллекционеров.'
}))

const { data, error } = await useAsyncData('public-collections', async () => {
  await fetchRecommendedCollections('all', true)
  return recommended.value
})
if (error.value) throw createError({ statusCode: 503, fatal: true })
recommended.value = data.value ?? []
const selectedPath = ref<string[]>([])
const query = ref('')

function resetSearch() {
  query.value = ''
  selectedPath.value = []
}

const all = computed(() => recommended.value)
const normalize = (text: string) => text.toLowerCase().replaceAll('ё', 'е')
const terms = computed(() => normalize(query.value).split(/\s+/).filter(Boolean))
const searchable = computed(() => all.value.map(collection => {
  const tags = collection.tags ?? []
  const text = normalize([collection.title, collection.description, ...tags, ...tags.map(canonicalTag)].join(' '))
  return { collection, text }
}))

const results = computed(() => searchable.value
  .filter(({ collection, text }) =>
    terms.value.every(term => text.includes(term)) &&
    (!selectedPath.value.length || collection.tags?.some(tag => matchesPrefix(tag, selectedPath.value)))
  )
  .map(({ collection }) => collection))
</script>

<style scoped>
.search { position: relative; margin-bottom: 16px; }
.search svg {
  position: absolute;
  left: 16px;
  top: 50%;
  transform: translateY(-50%);
  width: 20px;
  height: 20px;
  color: var(--text-3);
  pointer-events: none;
}
.search input { padding-left: 46px; height: 48px; font-size: 16px; }
.found { margin-bottom: 16px; font-size: 13px; color: var(--text-3); }
</style>
