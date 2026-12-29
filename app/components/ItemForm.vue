<template>
  <div class="modal-overlay" @click.self="close" @keydown.esc="close">
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="item-form-title">
      <h2 id="item-form-title" class="modal-title">
        {{ bulk ? 'Предметы из фотографий' : itemToEdit ? 'Редактировать предмет' : 'Новый предмет' }}
      </h2>

      <form @submit.prevent="onSubmit">
        <fieldset :disabled="saving">
          <label v-if="!bulk" class="field">
            <span class="field-label">Название *</span>
            <input v-model="title" type="text" required pattern=".*\S.*" placeholder="Например, Марка 1990 года" />
          </label>

          <label v-if="!bulk" class="field">
            <span class="field-label">Описание</span>
            <textarea v-model="description" rows="3" placeholder="Состояние, особенности" />
          </label>

          <PhotoPicker v-model="photos" :bulk="bulk" :limit="bulk ? remaining : 10" />
          <div class="marks">
            <label v-for="label in contactLabels" :key="label" class="checkbox">
              <input v-model="labels" type="checkbox" :value="label" /> {{ label }}
            </label>
          </div>
          <small v-if="labels.length">На отмеченных карточках в публичной коллекции появится кнопка «Связаться с автором». Для связи используются только открытые телефон и почта из профиля.</small>
          <small v-if="bulk">Отметки применятся ко всем выбранным предметам.</small>
          <p v-if="progress" role="status">{{ progress }}</p>
          <p v-if="error" class="form-error" role="alert">{{ error }}</p>
          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" @click="close">Отмена</button>
            <button type="submit" class="btn btn-primary" :disabled="bulk && !photos.length">
              {{ saving ? 'Сохранение…' : bulk ? 'Добавить (' + photos.length + ')' : 'Сохранить' }}
            </button>
          </div>
        </fieldset>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Item, ItemInput } from '~/composables/useItems'
const props = defineProps<{
  itemToEdit?: Item | null
  extended: boolean
  bulk: boolean
  remaining: number
  save: (rows: ItemInput[]) => Promise<void>
}>()
const emit = defineEmits<{ close: [] }>()
const { photos, upload, progress } = usePhotos(props.itemToEdit)
const title = ref(props.itemToEdit?.title ?? '')
const description = ref(props.itemToEdit?.description ?? '')
const labels = ref([...(props.itemToEdit?.labels ?? [])])
const saving = ref(false)
const error = ref('')
function close() {
  if (!saving.value) emit('close')
}
async function onSubmit() {
  if (saving.value || (props.bulk && (!photos.value.length || photos.value.length > props.remaining))) return
  if (!props.extended && (labels.value.length || (!props.bulk && photos.value.length > 1))) {
    error.value = 'Галереи и отметки пока недоступны. Можно сохранить предмет с одним фото без отметок.'
    return
  }
  saving.value = true
  error.value = ''
  try {
    const urls = await upload()
    const marks = labels.value.length || props.itemToEdit?.labels ? { labels: labels.value } : {}
    const rows = props.bulk
      ? urls.map((image_url, i) => ({ title: photos.value[i]!.title.trim(), description: '', image_url, ...marks }))
      : [{
          title: title.value.trim(), description: description.value.trim(), image_url: urls[0] ?? null,
          ...(urls.length > 1 || props.itemToEdit?.extra_images ? { extra_images: urls.slice(1) } : {}), ...marks
        }]
    await props.save(rows)
    emit('close')
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Не удалось сохранить предметы.'
  } finally {
    saving.value = false
  }
}
</script>
<style scoped>
fieldset { padding: 0; border: 0; min-width: 0; }
.marks, .modal-actions { display: flex; flex-wrap: wrap; gap: 10px 16px; }
.checkbox { margin: 0; font-size: 14px; }
small, [role=status] { display: block; margin-top: 10px; color: var(--text-2); }
</style>
