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

    <p v-if="all.length" ref="summary" class="found" role="status" tabindex="-1">
      {{ selectedPath.length ? `По тегу «${selectedPath.join(' › ')}»` : terms.length ? 'Найдено коллекций' : 'Все публичные коллекции' }}:
      {{ results.length }}
      <span v-if="pageCount > 1"> · Страница {{ page }} из {{ pageCount }}</span>
    </p>

    <div v-if="all.length === 0" class="empty">Пока нет публичных коллекций.</div>

    <div v-else-if="results.length === 0" class="empty">
      По вашему запросу ничего не нашлось.
      <button type="button" class="btn btn-secondary" @click="resetSearch">Показать все</button>
    </div>

    <div v-else class="grid">
      <CollectionCard v-for="c in pageResults" :key="c.id" :collection="c" />
    </div>

    <nav v-if="pageCount > 1" class="pagination" aria-label="Страницы результатов поиска">
      <button type="button" class="btn btn-sm btn-secondary" aria-label="Предыдущая страница"
        :disabled="page === 1" @click="goToPage(page - 1)">‹</button>
      <button
        v-for="number in pageNumbers"
        :key="number"
        type="button"
        class="btn btn-sm"
        :class="number === page ? 'btn-primary' : 'btn-secondary'"
        :aria-current="number === page ? 'page' : undefined"
        :aria-label="`Страница ${number}`"
        @click="goToPage(number)"
      >{{ number }}</button>
      <button type="button" class="btn btn-sm btn-secondary" aria-label="Следующая страница"
        :disabled="page === pageCount" @click="goToPage(page + 1)">›</button>
    </nav>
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

const pageSize = 20
const page = ref(1)
const summary = ref<HTMLElement | null>(null)
const pageCount = computed(() => Math.ceil(results.value.length / pageSize))
const pageResults = computed(() => {
  const start = (page.value - 1) * pageSize
  return results.value.slice(start, start + pageSize)
})
const pageNumbers = computed(() => {
  const count = Math.min(5, pageCount.value)
  const first = Math.max(1, Math.min(page.value - 2, pageCount.value - count + 1))
  return Array.from({ length: count }, (_, i) => first + i)
})

watch([query, selectedPath], () => {
  page.value = 1
})

async function goToPage(number: number) {
  if (number === page.value) return
  page.value = number
  await nextTick()
  summary.value?.focus({ preventScroll: true })
  summary.value?.scrollIntoView({ block: 'start' })
}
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
.found { margin-bottom: 16px; scroll-margin-top: 20px; font-size: 13px; color: var(--text-3); }
.pagination { display: flex; justify-content: center; flex-wrap: wrap; gap: 6px; margin-top: 32px; }
.pagination .btn { min-width: 38px; padding: 0 8px; }
.pagination .btn:first-child, .pagination .btn:last-child { font-size: 22px; }
</style>
