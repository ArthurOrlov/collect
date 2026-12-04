<template>
  <section class="profile">
    <div class="profile-top">
      <h2 class="section-title">Мой профиль</h2>
      <button v-if="!editing" type="button" class="btn btn-secondary" @click="startEdit">
        {{ hasData ? 'Редактировать' : 'Заполнить профиль' }}
      </button>
    </div>

    <form v-if="editing" class="profile-form" @submit.prevent="onSubmit">
      <div class="form-grid">
        <label class="field">
          <span class="field-label">Имя</span>
          <input v-model="form.name" type="text" maxlength="80" autocomplete="name" placeholder="Как вас зовут" />
        </label>

        <label class="field">
          <span class="field-label">Телефон</span>
          <input v-model="form.phone" type="tel" maxlength="30" autocomplete="tel" placeholder="+7 900 000-00-00" />
        </label>

        <label class="field">
          <span class="field-label">Почта</span>
          <input v-model="form.email" type="email" maxlength="120" autocomplete="email" placeholder="name@example.com" />
        </label>

        <label class="field">
          <span class="field-label">Сайт</span>
          <input v-model="form.website" type="text" inputmode="url" maxlength="200" placeholder="example.com" />
        </label>
      </div>

      <label class="field">
        <span class="field-label">О себе</span>
        <textarea v-model="form.about" rows="4" maxlength="1000" placeholder="Расскажите о себе и своих увлечениях" />
      </label>

      <p v-if="error" class="form-error">{{ error }}</p>

      <div class="form-actions">
        <button type="button" class="btn btn-secondary" :disabled="saving" @click="editing = false">Отмена</button>
        <button type="submit" class="btn btn-primary" :disabled="saving">
          {{ saving ? 'Сохранение...' : 'Сохранить' }}
        </button>
      </div>
    </form>

    <div v-else-if="hasData" class="profile-card">
      <dl class="profile-list">
        <div v-if="details.name" class="row">
          <dt>Имя</dt>
          <dd>{{ details.name }}</dd>
        </div>
        <div v-if="details.phone" class="row">
          <dt>Телефон</dt>
          <dd><a :href="`tel:${phoneHref}`">{{ details.phone }}</a></dd>
        </div>
        <div v-if="details.email" class="row">
          <dt>Почта</dt>
          <dd><a :href="`mailto:${details.email}`">{{ details.email }}</a></dd>
        </div>
        <div v-if="details.website" class="row">
          <dt>Сайт</dt>
          <dd><a :href="websiteHref" target="_blank" rel="noopener noreferrer">{{ details.website }}</a></dd>
        </div>
        <div v-if="details.about" class="row">
          <dt>О себе</dt>
          <dd class="about">{{ details.about }}</dd>
        </div>
      </dl>
    </div>

    <div v-else-if="detailsLoaded" class="empty">
      Расскажите о себе — добавьте имя и контакты.
    </div>
  </section>
</template>

<script setup lang="ts">
import type { ProfileDetails } from '~/composables/useUserProfile'

const { details, detailsLoaded, fetchDetails, saveDetails } = useUserProfile()

const editing = ref(false)
const saving = ref(false)
const error = ref('')
const form = reactive<ProfileDetails>({ name: '', phone: '', email: '', website: '', about: '' })

const hasData = computed(() => Object.values(details.value).some(v => v))

const phoneHref = computed(() => details.value.phone.replace(/[^\d+]/g, ''))

const websiteHref = computed(() => {
  const url = details.value.website
  return /^https?:\/\//i.test(url) ? url : `https://${url}`
})

const startEdit = () => {
  Object.assign(form, details.value)
  error.value = ''
  editing.value = true
}

const onSubmit = async () => {
  if (saving.value) return
  saving.value = true
  error.value = ''
  try {
    await saveDetails({ ...form })
    editing.value = false
  } catch {
    error.value = 'Не удалось сохранить профиль. Попробуйте ещё раз.'
  } finally {
    saving.value = false
  }
}

onMounted(fetchDetails)
</script>

<style scoped>
.profile {
  margin-bottom: 64px;
  padding-bottom: 40px;
  border-bottom: 1px solid var(--border);
}
.profile-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 16px;
}
.profile-top .section-title { margin-bottom: 0; }

.profile-card,
.profile-form {
  padding: 24px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
}
.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0 20px;
}
.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
.form-error {
  margin-bottom: 12px;
  font-size: 13px;
  color: var(--danger);
}

.profile-list { display: grid; gap: 14px; }
.row {
  display: grid;
  grid-template-columns: 110px 1fr;
  gap: 16px;
  font-size: 14px;
}
.row dt { color: var(--text-3); }
.row dd { min-width: 0; overflow-wrap: anywhere; }
.row a { color: var(--accent); text-decoration: none; }
.row a:hover { text-decoration: underline; }
.about { white-space: pre-line; line-height: 1.6; }

@media (max-width: 700px) {
  .form-grid { grid-template-columns: 1fr; }
  .row { grid-template-columns: 1fr; gap: 2px; }
}
</style>
