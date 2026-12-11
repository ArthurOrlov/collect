<template>
  <div class="container page">
    <NuxtLink to="/news" class="back">
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 5-5 5 5 5" /></svg>
      Все новости
    </NuxtLink>

    <div v-if="!loaded" class="empty">Загрузка...</div>
    <div v-else-if="!article" class="empty">Новость не найдена.</div>

    <article v-else class="article">
      <time class="date" :datetime="article.created_at">{{ formatNewsDate(article.created_at) }}</time>
      <h1>{{ article.title }}</h1>
      <p v-if="article.excerpt" class="lead">{{ article.excerpt }}</p>

      <div v-if="article.image_url" class="media cover">
        <NuxtImg v-if="article.image_url" provider="supabase" :src="article.image_url.split('/collection-images/')[1]" :width="1200"
  :modifiers="{ resize: 'contain', quality: 85 }" :alt="article.title" />
      </div>

      <div v-if="article.content" class="body">{{ article.content }}</div>
    </article>
  </div>
</template>

<script setup lang="ts">
import type { NewsItem } from '~/composables/useNews'

const route = useRoute()
const { fetchNewsById } = useNews()

const article = ref<NewsItem | null>(null)
const loaded = ref(false)

useHead(() => ({ title: `${article.value?.title ?? 'Новость'} — lil collect` }))

onMounted(async () => {
  article.value = await fetchNewsById(String(route.params.id))
  loaded.value = true
})
</script>

<style scoped>
.back {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 24px;
  font-size: 14px;
  color: var(--text-2);
  text-decoration: none;
  transition: color .15s;
}
.back:hover { color: var(--text); }
.back svg { width: 16px; height: 16px; }

.article { max-width: 760px; margin: 0 auto; }
.date { font-size: 13px; letter-spacing: 0.06em; color: var(--text-3); }
.article h1 { margin-top: 10px; font-size: clamp(28px, 4vw, 42px); line-height: 1.15; }
.lead { margin-top: 16px; font-size: 18px; line-height: 1.6; color: var(--text-2); }
.cover { margin-top: 28px; aspect-ratio: 16 / 9; border-radius: var(--radius-lg); }
.body {
  margin-top: 32px;
  font-size: 16px;
  line-height: 1.85;
  color: var(--text);
  white-space: pre-line;
  overflow-wrap: anywhere;
}
</style>
