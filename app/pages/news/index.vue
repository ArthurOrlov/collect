<template>
  <div class="container page">
    <div class="page-header">
      <div>
        <h1>Новости</h1>
        <p class="page-sub">Что нового в lil collect</p>
      </div>
    </div>

    <div v-if="!loaded" class="empty">Загрузка...</div>
    <div v-else-if="items.length === 0" class="empty">Пока нет новостей.</div>

    <div v-else class="grid">
      <NewsCard v-for="n in items" :key="n.id" :item="n" />
    </div>

    <nav v-if="pageCount > 1" class="pager" aria-label="Страницы новостей">
      <NuxtLink
        class="pager-btn"
        :class="{ off: page <= 1 }"
        :to="pageLink(page - 1)"
        :tabindex="page <= 1 ? -1 : undefined"
        aria-label="Назад"
      >
        <AppIcon name="arrow" class="flip" />
      </NuxtLink>

      <NuxtLink
        v-for="p in pageCount"
        :key="p"
        class="pager-btn"
        :class="{ active: p === page }"
        :to="pageLink(p)"
        :aria-current="p === page ? 'page' : undefined"
      >{{ p }}</NuxtLink>

      <NuxtLink
        class="pager-btn"
        :class="{ off: page >= pageCount }"
        :to="pageLink(page + 1)"
        :tabindex="page >= pageCount ? -1 : undefined"
        aria-label="Вперёд"
      >
        <AppIcon name="arrow" />
      </NuxtLink>
    </nav>
  </div>
</template>

<script setup lang="ts">
import type { NewsItem } from '~/composables/useNews'

useHead({ title: 'Новости — lil collect' })

const route = useRoute()
const { fetchNewsPage } = useNews()

const items = ref<NewsItem[]>([])
const total = ref(0)
const loaded = ref(false)

const page = computed(() => {
  const n = Number.parseInt(String(route.query.page ?? '1'), 10)
  return Number.isFinite(n) && n > 0 ? n : 1
})
const pageCount = computed(() => Math.max(1, Math.ceil(total.value / NEWS_PAGE_SIZE)))

const pageLink = (p: number) => ({ path: '/news', query: p > 1 ? { page: String(p) } : {} })

const load = async () => {
  const res = await fetchNewsPage(page.value)
  items.value = res.items
  total.value = res.total
  loaded.value = true
  if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
}

watch(page, load)
onMounted(load)
</script>

<style scoped>
.page-sub { margin-top: 4px; font-size: 14px; color: var(--text-2); }

.pager {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-top: 40px;
}
.pager-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 42px;
  height: 42px;
  padding: 0 12px;
  background: var(--surface);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius);
  font-size: 14px;
  color: var(--text);
  text-decoration: none;
  transition: background .25s, color .25s, border-color .25s, transform .12s;
}
.pager-btn .icon { width: 18px; height: 18px; }
.pager-btn .flip { transform: scaleX(-1); }
.pager-btn:hover { background: var(--text); border-color: var(--text); color: #fff; }
.pager-btn:active { transform: scale(.94); }
.pager-btn.active { background: var(--accent); border-color: var(--accent); color: #fff; }
.pager-btn.off { opacity: .35; pointer-events: none; }
</style>
