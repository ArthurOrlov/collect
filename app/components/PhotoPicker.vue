<template>
  <div class="field">
    <label>
      <span class="field-label">{{ bulk ? 'Фотографии предметов' : 'Фотографии' }}</span>
      <input type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" multiple @change="pick" />
    </label>
    <small>{{ bulk ? 'Каждое фото станет отдельным предметом. Проверьте названия.' : 'Первое фото — обложка. Нажмите на снимок, чтобы сделать его первым.' }}
      {{ photos.length }}<template v-if="Number.isFinite(limit)"> / {{ limit }}</template>
    </small>
    <p v-if="error" class="form-error" role="alert">{{ error }}</p>
    <div class="photos" :class="{ bulk }">
      <div v-for="(photo, i) in photos" :key="photo.src" class="thumb">
        <button type="button" class="picture" :disabled="bulk || !i" :aria-label="'Сделать обложкой фото ' + (i+1)" @click="promote(i)">
          <img :src="photo.src" :alt="'Фото ' + (i+1)" />
        </button>
        <input v-if="bulk" v-model="photo.title" :aria-label="'Название предмета ' + (i+1)" required pattern=".*\S.*" type="text" />
        <button type="button" class="remove" :aria-label="'Убрать фото ' + (i+1)" @click="remove(i)">×</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { PhotoDraft } from '~/composables/usePhotos'
const props = withDefaults(defineProps<{ bulk?: boolean; limit?: number }>(), { limit: 10 })
const photos = defineModel<PhotoDraft[]>({ required: true })
const error = ref('')
function pick(event: Event) {
  const input = event.target as HTMLInputElement
  const files = Array.from(input.files ?? [])
  input.value = ''
  error.value = ''
  if (files.length + photos.value.length > props.limit) {
    error.value = 'Можно добавить ещё ' + (props.limit - photos.value.length) + ' фото. Выберите меньше файлов.'
    return
  }
  if (files.some(f => !/^image\/(jpeg|png|webp|heic|heif)$/i.test(f.type) && !/\.hei[cf]$/i.test(f.name))) {
    error.value = 'Выберите изображения JPEG, PNG, WebP или HEIC.'
    return
  }
  for (const file of files) {
    const title = file.name.replace(/\.[^.]+$/, '').replace(/_/g, ' ').trim()
    photos.value.push({ file, title, src: URL.createObjectURL(file) })
  }
}
function remove(i: number) {
  const [photo] = photos.value.splice(i, 1)
  if (photo?.file) URL.revokeObjectURL(photo.src)
  error.value = ''
}
function promote(i: number) {
  photos.value.unshift(photos.value.splice(i, 1)[0]!)
}
</script>

<style scoped>
small { display: block; color: var(--text-2); margin: 8px 0; line-height: 1.5; }
.photos { display: flex; flex-wrap: wrap; gap: 10px; }
.thumb { position: relative; }
.picture { cursor: pointer; display: block; width: 86px; height: 86px; border-radius: 12px; overflow: hidden; padding: 0; border: 0; }
.picture:disabled { cursor: default; opacity: 1; }
.picture img { width: 100%; height: 100%; object-fit: cover; }
.photos:not(.bulk) .thumb:first-child .picture { outline: 3px solid var(--accent); }
.remove { border: 0; border-radius: 50%; width: 28px; height: 28px; font-size: 19px; background: var(--surface); position: absolute; right: 3px; top: 3px; }
.bulk .thumb { width: 100%; display: flex; align-items: center; gap: 8px; }
.bulk .picture { flex: none; width: 56px; height: 56px; }
.bulk input { min-width: 0; }
.bulk .remove { flex: none; position: static; }
</style>
