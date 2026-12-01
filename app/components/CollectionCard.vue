<template>
  <NuxtLink :to="`/collections/${collection.id}`" class="card">
    <div class="media card-image">
      <img v-if="collection.image_url" :src="collection.image_url" :alt="collection.title" loading="lazy" />
      <ImagePlaceholder v-else />
    </div>

    <div class="card-body">
      <h3>{{ collection.title }}</h3>
      <p>{{ collection.description || 'Без описания' }}</p>

      <div v-if="tags.length" class="tag-list">
        <span
          v-for="tag in tags.slice(0, MAX_VISIBLE)"
          :key="tag"
          class="tag"
          :title="tag"
        >{{ tagLeaf(tag) }}</span>
        <span v-if="tags.length > MAX_VISIBLE" class="tag tag-more">+{{ tags.length - MAX_VISIBLE }}</span>
      </div>
    </div>
  </NuxtLink>
</template>

<script setup lang="ts">
import type { Collection } from '~/composables/useCollections'

const props = defineProps<{ collection: Collection }>()

const MAX_VISIBLE = 2
const tags = computed(() => (props.collection.tags ?? []).map(canonicalTag).filter(Boolean))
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
  transition: border-color .15s, box-shadow .15s;
}
.card:hover {
  border-color: var(--border-strong);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.05);
}

.card-image { aspect-ratio: 4 / 3; }

.card-body {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
  padding: 14px 16px 16px;
}
.card-body h3 {
  font-size: 15px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.card-body p {
  font-size: 13px;
  line-height: 1.5;
  color: var(--text-2);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.card-body .tag-list { margin-top: auto; padding-top: 6px; }
.tag-more { background: var(--surface-muted); color: var(--text-2); }
</style>
