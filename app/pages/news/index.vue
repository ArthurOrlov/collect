<template>
  <div class="container page">
    <div class="page-header">
      <h1>Все новости</h1>
      <nav v-if="years.length || year" class="years" aria-label="Новости по годам">
        <NuxtLink to="/news" :aria-current="!year ? 'true' : undefined">Все годы</NuxtLink>
        <NuxtLink v-for="y in years" :key="y" :to="{ path: '/news', query: { year: y } }"
          :aria-current="year === y ? 'true' : undefined">{{ y }}</NuxtLink>
      </nav>
    </div>

    <div v-if="yearsError" role="alert">
      Не удалось загрузить список годов. <button class="btn btn-link" @click="loadYears">Повторить</button>
    </div>
    <div v-if="pending" class="empty" role="status">Загрузка…</div>
    <div v-else-if="failed" class="empty" role="alert">
      Не удалось загрузить новости. <button class="btn btn-link" @click="load">Повторить</button>
    </div>
    <div v-else-if="!items.length" class="empty">
      {{ year ? `За ${year} год новостей нет.` : 'Пока нет новостей.' }}
    </div>
    <template v-else>
      <section v-for="[groupYear, articles] in groups" :key="groupYear" class="year-group">
        <h2 class="section-title">{{ groupYear }}</h2>
        <div class="grid">
          <NewsCard v-for="article in articles" :key="article.id" :item="article" :archive-query="pageLink(page).query" />
        </div>
      </section>

      <nav v-if="pageCount > 1" class="pager" aria-label="Страницы новостей">
        <NuxtLink v-if="page > 1" :to="pageLink(page - 1)" aria-label="Назад">
          <AppIcon name="arrow" class="flip" />
        </NuxtLink>
        <template v-for="(p, i) in pages" :key="p ?? `gap-${i}`">
          <NuxtLink v-if="p" :to="pageLink(p)" :aria-current="p === page ? 'page' : undefined">{{ p }}</NuxtLink>
          <span v-else aria-hidden="true">…</span>
        </template>
        <NuxtLink v-if="page < pageCount" :to="pageLink(page + 1)" aria-label="Вперёд">
          <AppIcon name="arrow" />
        </NuxtLink>
      </nav>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { NewsSummary } from '~/composables/useNews'

const route = useRoute()
const router = useRouter()
const { fetchNewsYears, fetchNewsPage } = useNews()
const years = ref<number[]>([])
const yearsError = ref(false)
const items = ref<NewsSummary[]>([])
const total = ref(0)
const pending = ref(true)
const failed = ref(false)

const year = computed(() => {
  const value = route.query.year
  return typeof value === 'string' && /^[1-9]\d{3}$/.test(value) ? Number(value) : undefined
})
const page = computed(() => {
  const value = route.query.page
  return typeof value === 'string' && /^[1-9]\d{0,7}$/.test(value) ? Number(value) : 1
})
const pageCount = computed(() => Math.max(1, Math.ceil(total.value / NEWS_PAGE_SIZE)))
const pageLink = (p: number) => ({
  path: '/news',
  query: { year: year.value?.toString(), page: p > 1 ? String(p) : undefined }
})
const pages = computed(() => {
  const result: (number | null)[] = []
  const last = pageCount.value
  const start = Math.max(2, Math.min(page.value - 1, last - 3))
  result.push(1)
  if (start > 2) result.push(null)
  for (let p = start; p <= Math.min(start + 2, last - 1); p++) result.push(p)
  if (start + 3 < last) result.push(null)
  if (last > 1) result.push(last)
  return result
})
const groups = computed(() => {
  const byYear = new Map<number, NewsSummary[]>()
  for (const article of items.value) {
    const y = newsYear(article.created_at)
    if (!byYear.has(y)) byYear.set(y, [])
    byYear.get(y)!.push(article)
  }
  return byYear
})

async function loadYears() {
  yearsError.value = false
  try {
    years.value = await fetchNewsYears()
  } catch {
    yearsError.value = true
  }
}

let requestId = 0
async function load() {
  const id = ++requestId
  pending.value = true
  failed.value = false
  try {
    const result = await fetchNewsPage(page.value, year.value)
    if (id !== requestId) return
    total.value = result.total
    if (page.value > pageCount.value) {
      await router.replace(pageLink(pageCount.value))
      return
    }
    items.value = result.items
  } catch {
    if (id === requestId) failed.value = true
  } finally {
    if (id === requestId) pending.value = false
  }
}

const { data: archive, error } = await useAsyncData('archive:' + year.value + ':' + page.value, async () => {
  const [result, dates] = await Promise.all([
    fetchNewsPage(page.value, year.value),
    fetchNewsYears().catch(() => null)
  ])
  return { ...result, dates }
})
if (error.value || !archive.value) throw createError({ statusCode: 503, fatal: true })
items.value = archive.value.items
total.value = archive.value.total
years.value = archive.value.dates ?? []
yearsError.value = !archive.value.dates
pending.value = false
if (page.value > pageCount.value) await navigateTo(pageLink(pageCount.value), { redirectCode: 302, replace: true })

usePageSeo(() => ({
  type: 'CollectionPage',
  title: 'Новости коллекционеров' + (year.value ? ' за ' + year.value + ' год' : '') + (page.value > 1 ? ' · страница ' + page.value : '') + ' — lil collect',
  description: 'Новости мира коллекционирования и обновления lil collect. ' + items.value.slice(0, 3).map(a => a.title).join('. '),
  noindex: failed.value || (!!year.value && !items.value.length)
}))
watch([year, page], () => {
  window.scrollTo(0, 0)
  load()
})
</script>

<style scoped>
.page-header { flex-wrap: wrap; }
.year-group + .year-group { margin-top: 40px; }
.grid { grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr)); }
@media (min-width: 1084px) {
  .grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}
.years, .pager {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.pager { justify-content: center; margin-top: 40px; }
.years a, .pager a {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 42px;
  min-height: 42px;
  padding: 0 12px;
  background: var(--surface-muted);
  border-radius: var(--radius);
  font-size: 14px;
  font-weight: 600;
  color: var(--text);
  text-decoration: none;
  transition: background .25s, color .25s;
}
.years a { border-radius: var(--pill); padding: 0 18px; }
.pager .icon { width: 18px; height: 18px; }
.pager .flip { transform: scaleX(-1); }
nav a:hover { background: var(--accent-soft); color: var(--accent-ink); }
nav a[aria-current] { background: var(--deep); color: var(--surface); }
@media (max-width: 480px) {
  .pager { gap: 4px; }
  .pager a { min-width: 34px; padding: 0 6px; }
  .years a { padding: 0 12px; }
}
</style>
