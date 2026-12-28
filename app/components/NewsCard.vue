<template>
  <NuxtLink :to="{ path: `/news/${item.id}`, query: archiveQuery }" class="card">
    <div class="media card-image">
      <CardImage v-if="item.image_url" :src="item.image_url" :alt="item.title" />
      <ImagePlaceholder v-else />
    </div>

    <div class="card-body">
      <time class="card-date" :datetime="item.created_at">{{ formatNewsDate(item.created_at, 'Europe/Moscow') }}</time>
      <h3>{{ item.title }}</h3>
      <p v-if="item.excerpt">{{ item.excerpt }}</p>
    </div>
  </NuxtLink>
</template>

<script setup lang="ts">
import type { NewsSummary } from '~/composables/useNews'

defineProps<{ item: NewsSummary; archiveQuery?: { year?: string; page?: string } }>()
</script>

<style scoped>
.card {
  display: flex;
  flex-direction: column;
  height: 100%;
  text-decoration: none;
  color: inherit;
}
.card:active { transform: scale(.99); }

.card-image {
  aspect-ratio: 16 / 10;
  border-radius: var(--radius-xl);
  box-shadow: 0 6px 18px rgba(100, 80, 60, 0.08);
  transition: transform .45s cubic-bezier(.2, .7, .2, 1), box-shadow .45s ease;
}
.card:hover .card-image {
  transform: translateY(-4px);
  box-shadow: 0 18px 36px rgba(100, 80, 60, 0.16);
}
.card-image img { transition: transform .6s cubic-bezier(.2, .7, .2, 1); }
.card:hover .card-image img { transform: scale(1.04); }

.card-body {
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
  padding: 16px 6px 4px;
}
.card-date { font-size: 12px; letter-spacing: 0.06em; color: var(--text-3); }
.card-body h3 {
  transition: color .25s;
  font-size: 16px;
  line-height: 1.35;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.card:hover .card-body h3 { color: var(--accent-ink); }
.card-body p {
  font-size: 13px;
  line-height: 1.6;
  color: var(--text-2);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
