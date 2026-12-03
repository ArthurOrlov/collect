<template>
  <NuxtLink :to="`/news/${item.id}`" class="card">
    <div class="media card-image">
      <img v-if="item.image_url" :src="item.image_url" :alt="item.title" loading="lazy" />
      <ImagePlaceholder v-else />
    </div>

    <div class="card-body">
      <time class="card-date" :datetime="item.created_at">{{ formatNewsDate(item.created_at) }}</time>
      <h3>{{ item.title }}</h3>
      <p v-if="item.excerpt">{{ item.excerpt }}</p>
    </div>
  </NuxtLink>
</template>

<script setup lang="ts">
import type { NewsItem } from '~/composables/useNews'

defineProps<{ item: NewsItem }>()
</script>

<style scoped>
.card {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  overflow: hidden;
  text-decoration: none;
  color: inherit;
  transition: border-color .2s, box-shadow .2s, transform .2s;
}
.card:hover {
  border-color: var(--border-strong);
  box-shadow: 0 8px 24px rgba(18, 35, 27, 0.08);
  transform: translateY(-2px);
}
.card:active { transform: translateY(0) scale(.99); }

.card-image { aspect-ratio: 16 / 10; }
.card-image img { transition: transform .6s cubic-bezier(.2, .7, .2, 1); }
.card:hover .card-image img { transform: scale(1.04); }

.card-body {
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
  padding: 16px 18px 20px;
}
.card-date { font-size: 12px; letter-spacing: 0.06em; color: var(--text-3); }
.card-body h3 {
  font-size: 16px;
  line-height: 1.35;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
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
