<template>
  <div class="item-card">
    <div class="media item-image" :class="{ zoomable: item.image_url }" @click="openImage">
      <NuxtImg
        v-if="item.image_url"
        provider="supabase"
        :src="item.image_url.split('/collection-images/')[1]"
        :width="400"
        :height="400"
        :modifiers="{ resize: 'cover', quality: 80 }"
        :alt="item.title"
        loading="lazy"
      />
      <ImagePlaceholder v-else />
    </div>

    <div class="item-body">
      <h3>{{ item.title }}</h3>
      <p v-if="item.description">{{ item.description }}</p>
    </div>

    <div v-if="editable" class="item-actions">
      <button type="button" class="action" @click="$emit('edit', item)">Изменить</button>
      <button type="button" class="action danger" @click="isConfirmOpen = true">Удалить</button>
    </div>

    <ImageModal
      v-if="isImageOpen && item.image_url"
      :image-url="item.image_url"
      @close="isImageOpen = false"
    />

    <ConfirmModal
      v-if="isConfirmOpen"
      @cancel="isConfirmOpen = false"
      @confirm="handleConfirmDelete"
    />
  </div>
</template>

<script setup lang="ts">
import type { Item } from '~/composables/useItems'

const props = defineProps<{ item: Item; editable?: boolean }>()
const emit = defineEmits<{
  edit: [item: Item]
  delete: [id: string]
}>()

const isImageOpen = ref(false)
const isConfirmOpen = ref(false)

const openImage = () => {
  if (props.item.image_url) isImageOpen.value = true
}

const handleConfirmDelete = () => {
  emit('delete', props.item.id)
  isConfirmOpen.value = false
}
</script>

<style scoped>
.item-card {
  display: flex;
  flex-direction: column;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.item-image { aspect-ratio: 4 / 3; }
.item-image.zoomable { cursor: zoom-in; }
.item-image img { transition: opacity .2s; }
.item-image.zoomable:hover img { opacity: .92; }

.item-body {
  flex: 1;
  padding: 14px 16px 16px;
}
.item-body h3 { font-size: 15px; margin-bottom: 4px; }
.item-body p {
  font-size: 13px;
  line-height: 1.5;
  color: var(--text-2);
}

.item-actions { display: flex; border-top: 1px solid var(--border); }
.action {
  flex: 1;
  padding: 10px;
  border: none;
  background: transparent;
  font-size: 13px;
  color: var(--text-2);
  transition: background .15s, color .15s;
}
.action:hover { background: var(--surface-muted); color: var(--text); }
.action + .action { border-left: 1px solid var(--border); }
.action.danger:hover { background: var(--danger-soft); color: var(--danger); }
</style>
