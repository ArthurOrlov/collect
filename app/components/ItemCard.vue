<template>
  <div class="item-card">
    <PhotoGallery v-if="item.image_url" class="item-image" :images="photoUrls(item)" :title="item.title" />
    <div v-else class="media item-image"><ImagePlaceholder /></div>

    <div class="item-body">
      <h3>{{ item.title }}</h3>
      <div v-if="item.labels?.length" class="tag-list">
        <span v-for="label in item.labels" :key="label" class="tag">{{ label }}</span>
      </div>
      <p v-if="item.description">{{ item.description }}</p>
    </div>

    <AuthorContact
      v-if="authorId && item.labels?.some(label => contactLabels.includes(label))"
      :key="authorId"
      :author-id="authorId"
    />

    <div v-if="editable" class="item-actions">
      <button v-if="movable" type="button" class="grip" aria-label="Переместить карточку" title="Перетащите или используйте стрелки"
        @keydown.left.prevent="emit('move', -1)" @keydown.up.prevent="emit('move', -1)"
        @keydown.right.prevent="emit('move', 1)" @keydown.down.prevent="emit('move', 1)">⠿</button>
      <button type="button" class="action" @click="$emit('edit', item)">Изменить</button>
      <button type="button" class="action danger" @click="isConfirmOpen = true">Удалить</button>
    </div>

    <ConfirmModal
      v-if="isConfirmOpen"
      @cancel="isConfirmOpen = false"
      @confirm="handleConfirmDelete"
    />
  </div>
</template>

<script setup lang="ts">
import type { Item } from '~/composables/useItems'

const props = defineProps<{ item: Item; authorId?: string; editable?: boolean; movable?: boolean }>()
const emit = defineEmits<{
  move: [delta: number]
  edit: [item: Item]
  delete: [id: string]
}>()

const isConfirmOpen = ref(false)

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
.tag-list { margin: 8px 0; }
.grip { touch-action: none; cursor: grab; padding: 8px 12px; background: transparent; color: var(--text-2); border: none; font-size: 20px; }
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
