<template>
  <div class="modal-overlay" @click.self="emit('close')" @keydown.esc="emit('close')">
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="item-form-title">
      <h2 id="item-form-title" class="modal-title">
        {{ itemToEdit ? 'Редактировать предмет' : 'Новый предмет' }}
      </h2>

      <form @submit.prevent="onSubmit">
        <label class="field">
          <span class="field-label">Название *</span>
          <input v-model="title" type="text" required placeholder="Например, Марка 1990 года" />
        </label>

        <label class="field">
          <span class="field-label">Описание</span>
          <textarea v-model="description" rows="3" placeholder="Состояние, особенности" />
        </label>

        <label class="field">
          <span class="field-label">Фото</span>
          <input type="file" accept="image/*" @change="onFile" />
        </label>

        <div v-if="imagePreview" class="preview">
          <NuxtImg :src="imagePreview" alt="Предпросмотр" />
          <button type="button" class="preview-remove" aria-label="Убрать фото" @click="handleRemoveImage">✕</button>
        </div>

        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" @click="emit('close')">Отмена</button>
          <button type="submit" class="btn btn-primary" :disabled="isSaving">
            {{ isSaving ? 'Сохранение...' : 'Сохранить' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Item } from '~/composables/useItems'

const props = defineProps<{
  itemToEdit?: Item | null
}>()

const emit = defineEmits<{
  close: []
  save: [data: { title: string; description: string; imageFile: File | null; removeImage: boolean }]
}>()

const title = ref(props.itemToEdit?.title || '')
const description = ref(props.itemToEdit?.description || '')
const imageFile = ref<File | null>(null)
const imagePreview = ref<string | null>(props.itemToEdit?.image_url || null)
const removeImageFlag = ref(false)
const isSaving = ref(false)

const onFile = (e: Event) => {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  imageFile.value = file
  removeImageFlag.value = false
  const reader = new FileReader()
  reader.onload = () => { imagePreview.value = reader.result as string }
  reader.readAsDataURL(file)
}

const handleRemoveImage = () => {
  imageFile.value = null
  imagePreview.value = null
  removeImageFlag.value = true
}

const onSubmit = () => {
  if (!title.value.trim() || isSaving.value) return
  isSaving.value = true

  emit('save', {
    title: title.value,
    description: description.value,
    imageFile: imageFile.value,
    removeImage: removeImageFlag.value
  })
}
</script>