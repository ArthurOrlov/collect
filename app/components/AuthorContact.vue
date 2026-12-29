<template>
  <div class="author-contact">
    <button class="btn btn-secondary btn-sm" type="button" :disabled="loading"
      :aria-expanded="expanded" @click="toggle">
      <AppIcon name="mail" /> {{ loading ? 'Загрузка…' : 'Связаться с автором' }}
    </button>
    <template v-if="expanded">
      <p v-if="failed" role="alert">Не удалось загрузить контакты. Попробуйте ещё раз.</p>
      <div v-else-if="phone" class="channels" role="group" aria-label="Способ связи">
        <a :href="'https://wa.me/' + phone" target="_blank" rel="noopener noreferrer">WhatsApp</a>
        <a :href="'https://t.me/+' + phone" target="_blank" rel="noopener noreferrer">Telegram</a>
        <a v-if="mail" :href="mail">Почта</a>
      </div>
      <p v-else role="status">Автор не оставил контактов</p>
    </template>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ authorId: string }>()
const db = useLayeroData()
const expanded = ref(false)
const loading = ref(false)
const failed = ref(false)
const phone = ref('')
const mail = ref('')

async function toggle() {
  if (expanded.value && !failed.value) {
    expanded.value = false
    return
  }
  loading.value = true
  failed.value = false
  try {
    const profile = await fetchPublicProfile(db, props.authorId)
    const digits = profile?.phone.replace(/\D/g, '').replace(/^8(?=\d{10}$)/, '7') ?? ''
    phone.value = /^[1-9]\d{9,14}$/.test(digits) ? digits : ''
    const email = profile?.email ?? ''
    mail.value = /^[^\s@]+@[^\s@]+$/.test(email)
      ? 'mailto:' + encodeURIComponent(email).replace('%40', '@') : ''
    if (!phone.value && mail.value) {
      expanded.value = false
      window.location.href = mail.value
      return
    }
  } catch {
    failed.value = true
  } finally {
    loading.value = false
  }
  expanded.value = true
}
</script>

<style scoped>
.author-contact { padding: 0 14px 14px; text-align: center; font-size: 13px; }
.btn { width: 100%; padding-inline: 8px; }
.channels { display: flex; justify-content: center; gap: 8px 14px; flex-wrap: wrap; }
.channels, p { margin: 12px 0 0; }
.channels a { font-weight: 600; color: var(--deep); text-decoration: underline; text-underline-offset: 3px; }
</style>
