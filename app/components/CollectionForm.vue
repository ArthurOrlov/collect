<template>
  <div class="modal-overlay" @click.self="emit('close')" @keydown.esc="emit('close')">
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="collection-form-title">
      <h2 id="collection-form-title" class="modal-title">
        {{ collectionToEdit ? 'Редактировать коллекцию' : 'Новая коллекция' }}
      </h2>

      <form @submit.prevent="onSubmit">
        <label class="field">
          <span class="field-label">Название *</span>
          <input
            v-model="title"
            type="text"
            required
            maxlength="80"
            placeholder="Например, Марки СССР"
          />
        </label>

        <label class="field">
          <span class="field-label">Описание</span>
          <textarea
            v-model="description"
            rows="3"
            placeholder="Кратко о коллекции"
          />
        </label>

        <div class="field">
          <span class="field-label">Теги</span>
          <TagPicker v-model="tags" :extra-tags="extraTags" />
        </div>

        <label class="field">
          <span class="field-label">Фото</span>
          <input type="file" accept="image/*" @change="onFile" />
        </label>

        <div v-if="imagePreview" class="preview">
          <NuxtImg :src="imagePreview" alt="Предпросмотр" />
          <button type="button" class="preview-remove" aria-label="Убрать фото" @click="removeImage">✕</button>
        </div>

        <label class="checkbox">
          <input v-model="isPublic" type="checkbox" />
          <span>Публичная коллекция</span>
        </label>

        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" @click="emit('close')">Отмена</button>
          <button type="submit" class="btn btn-primary" :disabled="saving">
            {{ saving ? 'Сохранение...' : (collectionToEdit ? 'Сохранить' : 'Создать') }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Collection } from '~/composables/useCollections'

const props = defineProps<{
  saving?: boolean
  extraTags?: string[]
  collectionToEdit?: Collection | null
}>()

const emit = defineEmits<{
  close: []
  save: [data: { title: string; description: string; imageFile: File | null; removeImage: boolean; isPublic: boolean; tags: string[] }]
}>()

const title = ref(props.collectionToEdit?.title || '')
const description = ref(props.collectionToEdit?.description || '')
const imageFile = ref<File | null>(null)
const imagePreview = ref<string | null>(props.collectionToEdit?.image_url || null)
const tags = ref<string[]>([...(props.collectionToEdit?.tags ?? [])])
const isPublic = ref(props.collectionToEdit?.is_public ?? false)
const removedImage = ref(false)

const onFile = (e: Event) => {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  imageFile.value = file
  removedImage.value = false
  const reader = new FileReader()
  reader.onload = () => { imagePreview.value = reader.result as string }
  reader.readAsDataURL(file)
}

const removeImage = () => {
  imageFile.value = null
  imagePreview.value = null
  removedImage.value = true
}

const onSubmit = () => {
  if (!title.value.trim()) return
  emit('save', {
    title: title.value.trim(),
    description: description.value.trim(),
    imageFile: imageFile.value,
    removeImage: removedImage.value,
    isPublic: isPublic.value,
    tags: tags.value
  })
}
</script>
