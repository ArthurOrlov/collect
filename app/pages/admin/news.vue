<template>
  <div class="container page editor">
    <NuxtLink class="btn btn-link" to="/my">Мои коллекции</NuxtLink>
    <div class="page-header">
      <h1>{{ editing ? (editing.id ? 'Редактировать новость' : 'Новая новость') : 'Управление новостями' }}</h1>
      <button v-if="!editing" class="btn btn-primary" @click="openEditor()">Добавить новость</button>
    </div>

    <NewsEditorForm v-if="editing" :article="editing" @cancel="editing = null" @saved="onSaved" />
    <template v-else>
      <p v-if="message" class="notice" role="status">{{ message }}</p>
      <div v-if="loading" class="empty">Загрузка…</div>
      <div v-else-if="failed" class="empty" role="alert">
        Не удалось загрузить новости. <button class="btn btn-link" @click="load(page)">Повторить</button>
      </div>
      <div v-else-if="!items.length" class="empty">Здесь появятся ваши черновики и опубликованные новости.</div>
      <template v-else>
        <article v-for="item in items" :key="item.id" class="entry">
          <div>
            <p>{{ !item.published ? 'Черновик' : scheduled(item) ? 'Запланировано' : 'Опубликовано' }} · {{ formatNewsDate(item.draft_publish_at || item.created_at) }}</p>
            <h2><NuxtLink v-if="item.published && !scheduled(item)" :to="`/news/${item.id}`">{{ item.title }}</NuxtLink><template v-else>{{ item.title }}</template></h2>
          </div>
          <button class="btn btn-secondary btn-sm" @click="openEditor(item)">Изменить</button>
        </article>
        <nav v-if="pages > 1" aria-label="Страницы новостей">
          <button class="btn btn-sm btn-secondary" :disabled="page === 1" @click="load(page - 1)">Назад</button>
          {{ page }} из {{ pages }}
          <button class="btn btn-sm btn-secondary" :disabled="page === pages" @click="load(page + 1)">Вперёд</button>
        </nav>
      </template>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { EditorNews, NewsDraft } from '~/composables/useNewsEditor'

definePageMeta({
  middleware: async (to) => {
    if (!useLayeroUser().value) return navigateTo({ path: '/login', query: { next: to.path } })
    const { canEditNews } = useNewsEditor()
    if (!await canEditNews()) return navigateTo('/my', { replace: true })
  }
})
useSeoMeta({ title: 'Управление новостями — lil collect', robots: 'noindex, nofollow' })
const { listNews } = useNewsEditor()
const items = ref<EditorNews[]>([])
const editing = ref<NewsDraft | null>(null)
const loading = ref(true)
const failed = ref(false)
const page = ref(1)
const pages = ref(1)
const message = ref('')

async function load(target: number) {
  loading.value = true
  page.value = target
  const { data, count, error } = await listNews(target)
  items.value = data ?? []
  pages.value = Math.max(1, Math.ceil(count / NEWS_PAGE_SIZE))
  failed.value = !!error
  loading.value = false
  window.scrollTo(0, 0)
}

const now = ref(Date.now())
const scheduled = (item: EditorNews) => item.published && Date.parse(item.created_at) > now.value
let clock: ReturnType<typeof setInterval>
onMounted(() => { clock = setInterval(() => { now.value = Date.now() }, 10000) })
onUnmounted(() => clearInterval(clock))

function openEditor(item?: EditorNews) {
  message.value = ''
  editing.value = item ? { ...item, publish_at: item.published ? item.created_at : item.draft_publish_at }
    : { id: null, publish_at: null, title: '', excerpt: '', content: '', image_url: null, published: false }
  window.scrollTo(0, 0)
}

function onSaved(published: boolean, publication: string | null) {
  now.value = Date.now()
  const wasPublic = editing.value?.published
  message.value = published && publication && Date.parse(publication) > now.value
    ? 'Публикация запланирована на ' + formatNewsDate(publication)
    : published ? (wasPublic ? 'Изменения опубликованы.' : 'Новость опубликована.')
    : (wasPublic ? 'Новость снята с публикации и сохранена в черновиках.' : 'Черновик сохранён.')
  const target = !editing.value?.id || (published && !wasPublic) ? 1 : page.value
  editing.value = null
  load(target)
}

onMounted(() => load(1))
</script>

<style scoped>
.editor { max-width: 900px; }
.page-header { margin-top: 20px; flex-wrap: wrap; }
.notice { padding: 14px; background: var(--accent-soft); color: var(--deep); border-radius: var(--radius); }
.entry, nav { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; padding: 20px 0; }
.entry { border-bottom: 1px solid var(--border-strong); }
.entry div { flex: 1 1 240px; min-width: 0; }
.entry p { font-size: 13px; color: var(--text-2); }
.entry h2 { font-size: 18px; margin-top: 6px; overflow-wrap: anywhere; }
nav { justify-content: center; font-size: 14px; }
</style>
