<template>
  <div class="card-wrap">
  <NuxtLink :to="`/collections/${collection.id}`" class="card">
    <div class="media card-image">
      <CardImage
        v-if="collection.image_url"
        :src="collection.image_url"
        :alt="collection.title"
      />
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
  <CollectionLike v-if="collection.is_public" :collection="collection" class="card-like" />
  <CollectionFavorite
    v-if="collection.is_public && collection.user_id !== user?.id"
    :collection="collection" compact class="card-favorite"
  />
  </div>
</template>

<script setup lang="ts">
import type { Collection } from '~/composables/useCollections'

const props = defineProps<{ collection: Collection }>()
const user = useLayeroUser()

const MAX_VISIBLE = 2
const tags = computed(() => (props.collection.tags ?? []).map(canonicalTag).filter(Boolean))
</script>

<style scoped>
.card-wrap { position: relative; height: 100%; min-width: 0; }
.card-wrap .card-like { position: absolute; top: 10px; right: 10px; box-shadow: 0 2px 8px #0001; }
.card-wrap .card-favorite { position: absolute; top: 10px; left: 10px; }
.card {
  display: flex;
  flex-direction: column;
  height: 100%;
  text-decoration: none;
  color: inherit;
}

.card-image {
  aspect-ratio: 4 / 3;
  border-radius: var(--radius-xl);
  box-shadow: 0 6px 18px rgba(100, 80, 60, 0.08);
  transition: transform .45s cubic-bezier(.2, .7, .2, 1), box-shadow .45s ease;
}
.card-image img { transition: transform .8s cubic-bezier(.2, .7, .2, 1); }
.card:hover .card-image {
  transform: translateY(-4px);
  box-shadow: 0 18px 36px rgba(100, 80, 60, 0.16);
}
.card:hover .card-image img { transform: scale(1.05); }

.card-body {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
  padding: 16px 6px 4px;
}
.card-body h3 {
  font-size: 16px;
  transition: color .25s;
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
.card:hover .card-body h3 { color: var(--accent-ink); }
.card-body .tag-list { margin-top: auto; padding-top: 6px; }
.tag-more { background: var(--surface-muted); color: var(--text-2); }
</style>
