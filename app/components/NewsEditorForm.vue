<template>
  <form @submit.prevent="save(article.published)">
    <fieldset :disabled="saving">
      <label class="field">
        <span class="field-label">Заголовок *</span>
        <input v-model="title" type="text" maxlength="160" required autofocus />
      </label>
      <label class="field">
        <span class="field-label">Дата и время публикации · {{ timezone }}</span>
        <input v-model="publication" type="datetime-local" min="1000-01-01T00:00" max="9999-12-31T23:59" />
        <small>Оставьте поле пустым для публикации сразу. Будущее время отложит публикацию.</small>
      </label>
      <label class="field">
        <span class="field-label">Анонс для карточки</span>
        <textarea v-model="excerpt" maxlength="400" rows="3" />
      </label>
      <label class="field">
        <span class="field-label">Текст новости (обязателен для публикации)</span>
        <textarea v-model="content" maxlength="50000" rows="10" />
      </label>
      <label class="field">
        <span class="field-label">Обложка · горизонтальное фото</span>
        <input ref="picker" type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" @change="selectCover" />
      </label>
      <div v-if="preview || cover" class="cover">
        <img :src="preview || cover || undefined" alt="Предпросмотр обложки" />
        <button type="button" class="btn btn-secondary btn-sm" @click="removeCover">Убрать обложку</button>
      </div>
      <p v-if="error" class="form-error" role="alert">{{ error }}</p>
      <div class="page-actions">
        <button type="submit" :class="['btn', article.published ? 'btn-primary' : 'btn-secondary']">
          {{ saving ? 'Сохранение…' : article.published ? (scheduled ? 'Сохранить расписание' : 'Сохранить изменения') : 'Сохранить черновик' }}
        </button>
        <button v-if="article.published" type="button" class="btn btn-secondary" @click="save(false)">Снять с публикации</button>
        <button v-else type="button" class="btn btn-primary" @click="save(true)">{{ scheduled ? 'Запланировать' : 'Опубликовать' }}</button>
        <button type="button" class="btn btn-ghost" @click="emit('cancel')">Отмена</button>
      </div>
    </fieldset>
  </form>
</template>

<script setup lang="ts">
import type { NewsDraft } from '~/composables/useNewsEditor'

const props = defineProps<{ article: NewsDraft }>()
const emit = defineEmits<{ cancel: []; saved: [published: boolean, publication: string | null] }>()
const { uploadImage } = useImageUpload()
const { saveNews } = useNewsEditor()
const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone
function localTime(date: Date) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}
const initialTime = props.article.publish_at ? localTime(new Date(props.article.publish_at)) : ''
const publication = ref(initialTime)
const now = ref(Date.now())
let clock: ReturnType<typeof setInterval>
onMounted(() => { clock = setInterval(() => { now.value = Date.now() }, 10000) })
onBeforeUnmount(() => clearInterval(clock))
const scheduled = computed(() => Date.parse(publication.value) > now.value)
const title = ref(props.article.title)
const excerpt = ref(props.article.excerpt ?? '')
const content = ref(props.article.content ?? '')
const cover = ref(props.article.image_url)
const picker = ref<HTMLInputElement>()
const file = ref<File>()
const preview = ref('')
const error = ref('')
const saving = ref(false)

function clearPreview() {
  if (preview.value) URL.revokeObjectURL(preview.value)
  preview.value = ''
  file.value = undefined
}
onBeforeUnmount(clearPreview)

function removeCover() {
  clearPreview()
  cover.value = null
  if (picker.value) picker.value.value = ''
}

function selectCover() {
  const selected = picker.value?.files?.[0]
  if (!selected) return
  clearPreview()
  file.value = selected
  preview.value = URL.createObjectURL(selected)
}

async function save(published: boolean) {
  if (saving.value) return
  if (!title.value.trim()) return error.value = 'Введите заголовок.'
  if (published && !content.value.trim()) return error.value = 'Добавьте текст перед публикацией.'
  const date = publication.value ? new Date(publication.value) : null
  if (date && (!Number.isFinite(date.getTime()) || date.getFullYear() < 1000 || date.getFullYear() > 9999 || localTime(date) !== publication.value))
    return error.value = 'Проверьте дату и время публикации.'
  const publishAt = publication.value === initialTime ? props.article.publish_at : date?.toISOString() ?? null
  if (!published && props.article.published && !window.confirm('Снять новость с публикации и сохранить изменения в черновике?')) return
  saving.value = true
  error.value = ''
  try {
    if (file.value) {
      const url = await uploadImage(file.value)
      if (!url) throw new Error('Не удалось загрузить обложку. Попробуйте ещё раз.')
      cover.value = url
      clearPreview()
    }
    await saveNews({
      id: props.article.id, title: title.value.trim(), excerpt: excerpt.value.trim(),
      content: content.value.trim(), image_url: cover.value, published, publish_at: publishAt
    })
    emit('saved', published, publishAt)
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Не удалось сохранить новость.'
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
input[type="datetime-local"] { display: block; min-width: 0; width: 100%; padding: 10px 14px; border: 0; border-radius: var(--radius); background: var(--surface-muted); }
small { display: block; margin-top: 6px; color: var(--text-2); }
fieldset { min-width: 0; border: 0; padding: clamp(16px, 4vw, 32px); background: var(--surface); border-radius: var(--radius-xl); }
.cover { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-bottom: 20px; }
.cover img { width: min(100%, 300px); aspect-ratio: 16 / 9; object-fit: cover; border-radius: var(--radius); }
</style>
