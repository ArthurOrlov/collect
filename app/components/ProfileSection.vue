<template>
  <section class="profile">
    <div class="profile-top">
      <h2 class="section-title">Мой профиль</h2>
      <button v-if="!editing" type="button" class="btn btn-secondary btn-sm" :disabled="!detailsLoaded" @click="startEdit">
        <AppIcon name="edit" />
        {{ hasData ? 'Редактировать' : 'Заполнить' }}
      </button>
    </div>

    <img v-if="!editing && settings.cover_url" class="profile-cover" :src="settings.cover_url" alt="Обложка профиля" />
    <form v-if="editing" class="profile-form" @submit.prevent="onSubmit">
      <div class="avatar-field field-wrap">
        <span class="avatar" aria-hidden="true">
          <ProfileAvatar :file="form.avatar_file" :preview="preview" :initial="form.name.charAt(0).toUpperCase()" />
        </span>
        <div>
          <label class="field">
            <span class="field-label">Аватар</span>
            <input ref="picker" type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
              :disabled="saving || preparing" @change="selectAvatar" />
          </label>
          <p v-if="preparing" role="status">Подготовка фото…</p>
          <template v-if="preview || form.avatar_file">
            <button type="button" class="btn btn-link" :disabled="saving || preparing" @click="removeAvatar">Убрать аватар</button>
            <label class="checkbox pub">
              <input v-model="flags.avatar_file" type="checkbox" :disabled="saving" />
              <span>Показывать в публичном профиле</span>
            </label>
          </template>
        </div>
      </div>
      <div class="field-wrap">
        <label class="field">
          <span class="field-label">Обложка публичного профиля</span>
          <input type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" :disabled="saving" @change="pickCover" />
        </label>
        <template v-if="coverPreview || draft.cover_url">
          <img class="profile-cover" :src="coverPreview || draft.cover_url || undefined" alt="Предпросмотр обложки" />
          <button type="button" class="btn btn-link" :disabled="saving" @click="removeCover">Убрать обложку</button>
        </template>
      </div>
      <label class="field">
        <span class="field-label">Адрес публичного профиля</span>
        <input v-model.trim="draft.username" type="text" minlength="3" maxlength="30" pattern="[a-zA-Z0-9_]{3,30}" autocapitalize="none" placeholder="username" />
        <small>{{ draft.username ? 'lil-collect.ru/@' + draft.username.toLowerCase() : 'От 3 до 30 символов · латинские буквы, цифры и _' }}</small>
      </label>
      <label class="field">
        <span class="field-label">Закреплённая коллекция</span>
        <select v-model="draft.pinned_collection_id">
          <option :value="null">Без закрепления</option>
          <option v-for="c in publicCollections" :key="c.id" :value="c.id">{{ c.title }}</option>
        </select>
        <small>Публичная коллекция появится первой в профиле.</small>
      </label>
      <div class="form-grid">
        <div class="field-wrap">
          <label class="field">
            <span class="field-label">Имя</span>
            <input v-model="form.name" type="text" maxlength="80" autocomplete="name" placeholder="Как вас зовут" />
          </label>
          <label class="checkbox pub">
            <input v-model="flags.name" type="checkbox" />
            <span>Показывать в публичном профиле</span>
          </label>
        </div>
        <div class="field-wrap">
          <label class="field">
            <span class="field-label">Телефон</span>
            <input :value="form.phone" type="tel" inputmode="tel" maxlength="18" autocomplete="tel" placeholder="+7 (900) 000-00-00" @input="onPhoneInput" />
          </label>
          <label class="checkbox pub">
            <input v-model="flags.phone" type="checkbox" />
            <span>Показывать в публичном профиле</span>
          </label>
        </div>
        <div class="field-wrap">
          <label class="field">
            <span class="field-label">Почта</span>
            <input v-model="form.email" type="email" maxlength="120" autocomplete="email" placeholder="name@example.com" />
          </label>
          <label class="checkbox pub">
            <input v-model="flags.email" type="checkbox" />
            <span>Показывать в публичном профиле</span>
          </label>
        </div>
        <div class="field-wrap">
          <label class="field">
            <span class="field-label">Сайт</span>
            <input v-model="form.website" type="text" inputmode="url" maxlength="200" placeholder="example.com" />
          </label>
          <label class="checkbox pub">
            <input v-model="flags.website" type="checkbox" />
            <span>Показывать в публичном профиле</span>
          </label>
        </div>
      </div>

      <div class="field-wrap">
        <label class="field">
          <span class="field-label">О себе</span>
          <textarea v-model="form.about" rows="4" maxlength="1000" placeholder="Расскажите о себе и своих увлечениях" />
        </label>
        <label class="checkbox pub">
          <input v-model="flags.about" type="checkbox" />
          <span>Показывать в публичном профиле</span>
        </label>
      </div>

      <div class="field">
        <span class="field-label">Интересующие меня вещи</span>
        <TagPicker v-model="draftInterests" :extra-tags="extraTags" />
        <p class="pub">{{ localInterests ? 'Пока теги для рекомендаций сохраняются только в этом браузере.' : 'Эти теги видны только вам и помогают подобрать коллекции.' }}</p>
      </div>

      <p v-if="error" class="form-error">{{ error }}</p>

      <div class="form-actions">
        <button type="button" class="btn btn-ghost" :disabled="saving || preparing" @click="cancelEdit">Отмена</button>
        <button type="submit" class="btn btn-primary" :disabled="saving || preparing">
          {{ saving ? 'Сохранение...' : 'Сохранить' }}
        </button>
      </div>
    </form>

    <div v-else-if="hasData" class="me">
      <span class="avatar" aria-hidden="true">
        <ProfileAvatar :file="details.avatar_file" :initial="initial" />
      </span>

      <div class="me-body">
        <p v-if="details.name" class="me-name">{{ details.name }}</p>
        <NuxtLink v-if="settings.username" :to="'/@' + settings.username">@{{ settings.username }}</NuxtLink>
        <p v-if="details.about" class="me-about">{{ details.about }}</p>
        <div v-if="interests.length" class="interests">
          <h3 class="field-label">Интересующие меня вещи</h3>
          <div class="chips">
            <span v-for="tag in interests" :key="tag" class="chip" :title="tag">{{ tagLeaf(tag) }}</span>
          </div>
        </div>

        <div v-if="details.phone || details.email || details.website" class="chips">
          <a v-if="details.phone" class="chip" :href="`tel:${phoneHref}`">
            <AppIcon name="phone" />
            {{ details.phone }}
          </a>
          <a v-if="details.email" class="chip" :href="`mailto:${details.email}`">
            <AppIcon name="mail" />
            {{ details.email }}
          </a>
          <a v-if="details.website" class="chip" :href="websiteHref" target="_blank" rel="noopener noreferrer">
            <AppIcon name="globe" />
            {{ details.website }}
          </a>
        </div>
      </div>
    </div>

    <div v-else-if="detailsLoaded" class="empty">
      Добавьте имя и выберите теги в разделе «Интересующие меня вещи».
    </div>
    <CollectorStats v-if="stats && !editing" :stats="stats" :collections="publicCollections.length" />
  </section>
</template>

<script setup lang="ts">
import type { ProfileDetails, PublicFlags } from '~/composables/useUserProfile'

import type { Collection } from '~/composables/useCollections'
import type { CollectorSettings, CollectorSummary } from '~/composables/useCollector'
const props = defineProps<{ extraTags: string[]; collections: Collection[] }>()
const publicCollections = computed(() => props.collections.filter(c => c.is_public))
const user = useLayeroUser()
const { summary } = useCollector()
const stats = ref<CollectorSummary | null>(null)
const { uploadImage } = useImageUpload()
const draft = reactive<CollectorSettings>({ username: null, pinned_collection_id: null, cover_url: null })
const coverPreview = ref('')
const coverFile = ref<File>()
function removeCover() {
  if (coverPreview.value) URL.revokeObjectURL(coverPreview.value)
  coverPreview.value = ''
  coverFile.value = undefined
  draft.cover_url = null
}
function pickCover(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  removeCover()
  coverFile.value = file
  coverPreview.value = URL.createObjectURL(file)
  input.value = ''
}
onBeforeUnmount(removeCover)
const emit = defineEmits<{ interests: [tags: string[]]; settings: [value: CollectorSettings] }>()
const { details, settings, interests, localInterests, publicFlags, detailsLoaded, fetchDetails, saveDetails } = useUserProfile()
const draftInterests = ref<string[]>([])
watch(settings, value => emit('settings', value))
watch(interests, tags => emit('interests', tags))

const editing = ref(false)
const saving = ref(false)
const error = ref('')
const form = reactive<ProfileDetails>({ avatar_file: '', name: '', phone: '', email: '', website: '', about: '' })
const flags = reactive<PublicFlags>({ avatar_file: false, name: false, phone: false, email: false, website: false, about: false })

const hasData = computed(() => !!settings.value.username || !!settings.value.cover_url || interests.value.length > 0 || Object.values(details.value).some(v => v))

const initial = computed(() => details.value.name.charAt(0).toUpperCase())

const phoneHref = computed(() => details.value.phone.replace(/[^\d+]/g, ''))

const websiteHref = computed(() => {
  const url = details.value.website
  return /^https?:\/\//i.test(url) ? url : `https://${url}`
})

const formatPhone = (raw: string) => {
  let digits = raw.replace(/\D/g, '')
  if (!digits) return ''
  if (digits[0] === '8') digits = `7${digits.slice(1)}`
  else if (digits[0] !== '7') digits = `7${digits}`
  const d = digits.slice(1, 11)
  let out = '+7'
  if (d.length) out += ` (${d.slice(0, 3)}`
  if (d.length > 3) out += `) ${d.slice(3, 6)}`
  if (d.length > 6) out += `-${d.slice(6, 8)}`
  if (d.length > 8) out += `-${d.slice(8, 10)}`
  return out
}

const onPhoneInput = (e: Event) => {
  const el = e.target as HTMLInputElement
  const formatted = formatPhone(el.value)
  el.value = formatted
  form.phone = formatted
}

const picker = ref<HTMLInputElement>()
const avatar = ref<Blob>()
const preview = ref('')
const preparing = ref(false)

function clearPreview() {
  if (preview.value) URL.revokeObjectURL(preview.value)
  preview.value = ''
  avatar.value = undefined
}
onBeforeUnmount(clearPreview)

function cancelEdit() {
  removeCover()
  clearPreview()
  editing.value = false
}

function removeAvatar() {
  clearPreview()
  form.avatar_file = ''
  flags.avatar_file = false
  if (picker.value) picker.value.value = ''
}

async function selectAvatar() {
  const file = picker.value?.files?.[0]
  if (!file) return
  preparing.value = true
  error.value = ''
  try {
    const blob = await prepareAvatar(file)
    if (!picker.value) return
    clearPreview()
    avatar.value = blob
    preview.value = URL.createObjectURL(blob)
  } catch {
    if (picker.value) picker.value.value = ''
    error.value = 'Не удалось прочитать фото. Попробуйте выбрать другое изображение.'
  } finally {
    preparing.value = false
  }
}

const startEdit = () => {
  Object.assign(draft, settings.value)
  if (props.collections.length && !publicCollections.value.some(c => c.id === draft.pinned_collection_id)) draft.pinned_collection_id = null
  draftInterests.value = [...interests.value]
  Object.assign(form, details.value)
  form.phone = formatPhone(details.value.phone)
  Object.assign(flags, publicFlags.value)
  error.value = ''
  editing.value = true
}

const onSubmit = async () => {
  if (saving.value || preparing.value) return
  if (!stats.value && (coverFile.value || draft.username !== settings.value.username ||
      draft.pinned_collection_id !== settings.value.pinned_collection_id || draft.cover_url !== settings.value.cover_url)) {
    error.value = 'Обновление обложки, адреса и закреплённой коллекции пока недоступно. Обновите страницу и повторите попытку.'
    return
  }
  if (form.phone && form.phone.replace(/\D/g, '').length < 11) {
    error.value = 'Введите номер телефона полностью'
    return
  }
  saving.value = true
  error.value = ''
  try {
    if (avatar.value) {
      form.avatar_file = await uploadAvatar(avatar.value)
      clearPreview()
    }
    if (coverFile.value) {
      const url = await uploadImage(coverFile.value)
      if (!url) throw new Error('cover')
      removeCover()
      draft.cover_url = url
    }
    await saveDetails({ ...form }, { ...flags }, [...draftInterests.value], {
      ...draft, username: draft.username?.toLowerCase() || null
    })
    editing.value = false
  } catch (e) {
    error.value = e instanceof Error && /unique|duplicate|23505/i.test(e.message)
      ? 'Этот адрес уже занят. Выберите другой.'
      : 'Не удалось сохранить профиль. Попробуйте ещё раз.'
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  await fetchDetails()
  if (user.value) stats.value = await summary(user.value.id)
})
</script>

<style scoped>
.profile { margin-bottom: 72px; }
.profile-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
}
.profile-top .section-title { margin-bottom: 0; }

.profile-cover { width: 100%; aspect-ratio: 4 / 1; object-fit: cover; border-radius: var(--radius-lg); margin-bottom: 16px; }
select { width: 100%; padding: 14px; border: 0; border-radius: var(--radius); background: var(--surface-muted); color: var(--text); font: inherit; }
small { color: var(--text-2); }
.profile-form { max-width: 760px; }
.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0 20px;
}
.field-wrap { margin-bottom: 18px; }
.field-wrap .field { margin-bottom: 8px; }
.pub { margin-bottom: 0; font-size: 13px; color: var(--text-2); }
.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.me {
  display: flex;
  align-items: flex-start;
  gap: 24px;
}
.avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 76px;
  height: 76px;
  border-radius: 50%;
  background: linear-gradient(140deg, var(--sage) 0%, var(--sun) 100%);
  box-shadow: 0 10px 24px rgba(246, 185, 140, 0.3);
  font-family: var(--font-display);
  font-size: 30px;
  color: var(--deep);
}
.avatar-field { display: flex; align-items: center; gap: 18px; }
.avatar-field > div { min-width: 0; }
.avatar-field .pub { margin-top: 10px; }
.me-body { min-width: 0; padding-top: 4px; }
.me-name {
  font-family: var(--font-display);
  font-size: 24px;
  line-height: 1.25;
}
.me-about {
  max-width: 640px;
  margin-top: 8px;
  font-size: 15px;
  line-height: 1.75;
  color: var(--text-2);
  white-space: pre-line;
  overflow-wrap: anywhere;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 18px;
}
.chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  max-width: 100%;
  padding: 9px 16px;
  border-radius: var(--pill);
  background: var(--accent-soft);
  font-size: 13.5px;
  color: var(--text);
  text-decoration: none;
  overflow-wrap: anywhere;
  transition: background .25s, transform .25s cubic-bezier(.2, .7, .2, 1), box-shadow .25s;
}
.chip .icon { width: 16px; height: 16px; color: var(--accent-ink); }
.interests { margin-top: 18px; }
.interests .chips { margin-top: 8px; }
a.chip:hover {
  background: var(--sage);
  transform: translateY(-2px);
  box-shadow: 0 8px 18px rgba(124, 179, 146, 0.18);
}

@media (max-width: 700px) {
  .form-grid { grid-template-columns: 1fr; }
  .me { gap: 16px; }
  .avatar { width: 58px; height: 58px; font-size: 24px; }
  .me-name { font-size: 20px; }
}
</style>
