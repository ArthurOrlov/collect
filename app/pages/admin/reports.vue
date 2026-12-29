<template>
  <div class="container page reports ym-hide-content">
    <a class="btn btn-link" href="/admin">К пользователям</a>
    <h1>Жалобы на сообщения</h1>
    <p v-if="error" class="form-error" role="alert">{{ error }}</p>
    <p v-if="busy" role="status">Загрузка…</p>
    <p v-else-if="!reports.length" class="empty">Жалоб на этой странице нет.</p>
    <article v-for="r in reports" :key="r.id">
      <strong>{{ r.reviewed_at ? 'Рассмотрена' : 'Новая жалоба' }} · {{ chatTime(r.reported_at) }}</strong>
      <p>{{ r.reason }}</p>
      <blockquote>{{ r.body }}</blockquote>
      <small>Сообщение от {{ chatTime(r.sent_at) }}</small>
      <p>Отправитель <a :href="'/u/' + r.sender">{{ r.sender }}</a></p>
      <p>Заявитель <a :href="'/u/' + r.recipient">{{ r.recipient }}</a></p>
      <div class="controls">
        <button v-if="!r.reviewed_at" class="btn btn-secondary btn-sm" :disabled="busy" @click="review('resolve', r.id)">Закрыть жалобу</button>
        <button class="btn btn-sm" :class="r.suspended ? 'btn-secondary' : 'btn-danger'" :disabled="busy"
          @click="review(r.suspended ? 'restore' : 'suspend', r.id)">
          {{ r.suspended ? 'Вернуть доступ к чату' : 'Ограничить чат отправителя' }}
        </button>
      </div>
    </article>
    <nav v-if="offset || reports.length === 25" class="controls" aria-label="Страницы жалоб">
      <button class="btn btn-secondary" :disabled="busy || !offset" @click="load(offset - 25)">Назад</button>
      <button class="btn btn-secondary" :disabled="busy || reports.length < 25" @click="load(offset + 25)">Далее</button>
    </nav>
  </div>
</template>
<script setup lang="ts">
definePageMeta({
  middleware: async () => {
    if (!useLayeroUser().value || !await useUserDirectory().canViewUsers()) return navigateTo('/my')
  }
})
useSeoMeta({ title: 'Жалобы на сообщения — lil collect', robots: 'noindex, nofollow' })
interface Report {
  id: number
  body: string
  reason: string
  sender: string
  recipient: string
  reported_at: string
  sent_at: string
  reviewed_at: string | null
  suspended: boolean
}
const { request } = useChat()
const reports = ref<Report[]>([])
const offset = ref(0)
const busy = ref(false)
const error = ref('')
async function load(start: number) {
  busy.value = true
  error.value = ''
  try {
    reports.value = (await request<{ reports: Report[] }>('reports', { offset: start })).reports
    offset.value = start
  } catch (e) { error.value = (e as Error).message }
  finally { busy.value = false }
}
async function review(action: 'resolve' | 'suspend' | 'restore', message: number) {
  if (action !== 'resolve' && !confirm('Изменить доступ отправителя к личным сообщениям во всех диалогах?')) return
  busy.value = true
  try {
    await request(action, { message })
    await load(offset.value)
  } catch (e) { error.value = (e as Error).message }
  finally { busy.value = false }
}
onMounted(() => load(0))
</script>
<style scoped>
.reports { max-width: 880px; }
h1 { margin: 20px 0; font-size: clamp(24px, 4vw, 32px); }
article { background: var(--surface); padding: 22px; border-radius: var(--radius-lg); margin-bottom: 16px; overflow-wrap: anywhere; }
p, blockquote { margin-top: 12px; white-space: pre-wrap; }
blockquote { background: var(--surface-muted); padding: 16px; border-radius: 12px; }
.controls { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 18px; }
.controls .btn { white-space: normal; height: auto; min-height: 42px; }
</style>
