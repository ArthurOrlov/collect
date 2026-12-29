<template>
  <div class="container page inbox ym-hide-content">
    <h1>Сообщения</h1>
    <p v-if="error && !report && enabled !== false" class="form-error" role="alert">{{ error }}</p>
    <p v-if="connectionError && enabled !== false" class="form-error" role="alert">{{ connectionError }}</p>
    <p v-if="enabled === false" class="empty">Личные сообщения пока недоступны.</p>
    <div v-else class="layout" :class="{ opened: peer }">
      <aside aria-label="Диалоги">
        <h2>Диалоги</h2>
        <p v-if="!loaded" class="note">Загрузка…</p>
        <p v-else-if="!dialogs.length" class="note">Чтобы начать переписку, откройте профиль коллекционера и нажмите «Написать».</p>
        <NuxtLink v-for="d in dialogs" :key="d.id" :to="{ path: '/messages', query: { with: d.id } }"
          class="dialog" :class="{ selected: peer === d.id }">
          <span class="line"><strong>{{ contactLabel(d) }}</strong><i v-if="d.unread" aria-label="Есть непрочитанные" /></span>
          <span class="excerpt">{{ d.preview }}</span>
          <time :datetime="d.sent_at">{{ chatTime(d.sent_at) }}</time>
        </NuxtLink>
      </aside>

      <section aria-label="Переписка">
        <div v-if="!peer" class="placeholder"><AppIcon name="chat" />Выберите диалог</div>
        <template v-else>
          <div class="chat-head">
            <NuxtLink to="/messages" class="back" aria-label="К диалогам"><AppIcon name="arrow" /></NuxtLink>
            <template v-if="thread">
              <a :href="collectorPath(peer, thread.contact.username)" class="contact">{{ contactLabel(thread.contact) }}</a>
              <button type="button" class="btn btn-link" :disabled="busy" @click="toggleBlock">
                {{ thread.blocked ? 'Разблокировать' : 'Заблокировать' }}
              </button>
            </template>
          </div>
          <template v-if="thread">
            <div ref="feed" class="feed" role="log" aria-label="История сообщений">
              <button v-if="more" class="btn btn-secondary btn-sm earlier" :disabled="olderBusy" @click="older">Ранние сообщения</button>
              <p v-if="!messages.length" class="note">Здесь пока нет сообщений. Начните разговор о коллекции.</p>
              <article v-for="m in messages" :key="m.id" :class="{ mine: m.mine }">
                <p>{{ m.body }}</p>
                <div class="meta">
                  <time :datetime="m.sent_at">{{ chatTime(m.sent_at) }}</time>
                  <button v-if="!m.mine" :disabled="m.reported || busy" type="button" @click="report = m">
                    {{ m.reported ? 'Жалоба отправлена' : 'Пожаловаться' }}
                  </button>
                </div>
              </article>
            </div>
            <div v-if="thread.unavailable" class="note" role="status">
              {{ thread.blocked ? 'Вы заблокировали собеседника. Переписка сохранена.' : 'Обмен сообщениями недоступен.' }}
            </div>
            <form v-else class="composer" @submit.prevent="send">
              <textarea v-model="draft" rows="2" maxlength="2000" placeholder="Написать сообщение…"
                aria-label="Текст сообщения" :disabled="busy" @keydown.ctrl.enter.prevent="send" @keydown.meta.enter.prevent="send" />
              <button class="btn btn-primary" :disabled="busy || !draft.trim()">Отправить</button>
            </form>
          </template>
        </template>
      </section>
    </div>
    <p class="notice">Не сообщайте пароли, коды и данные карт. <a href="/terms">Правила</a> · <a href="/privacy">Конфиденциальность</a></p>

    <dialog ref="complaint" aria-labelledby="complaint-title" @close="resetReport">
      <form v-if="report" @submit.prevent="submitReport">
        <h2 id="complaint-title">Жалоба на сообщение</h2>
        <blockquote>{{ report.body }}</blockquote>
        <p>Администратор увидит это сообщение, время, идентификаторы участников и причину жалобы.</p>
        <label class="field">
          <span class="field-label">Причина жалобы</span>
          <textarea v-model="reason" required rows="3" maxlength="500" placeholder="Например, спам или оскорбление" />
        </label>
        <p v-if="error" role="alert" class="form-error">{{ error }}</p>
        <div class="modal-actions">
          <button type="button" class="btn btn-ghost" :disabled="busy" @click="complaint?.close()">Отмена</button>
          <button class="btn btn-primary" :disabled="busy || !reason.trim()">Отправить жалобу</button>
        </div>
      </form>
    </dialog>
  </div>
</template>

<script setup lang="ts">
import type { ChatDialog, ChatHistory, ChatMessage } from '~/composables/useChat'
useSeoMeta({ title: 'Сообщения — lil collect', robots: 'noindex, nofollow' })
const { request, enabled, unread } = useChat()
const route = useRoute()
const peer = computed(() => typeof route.query.with === 'string' ? route.query.with : '')
const dialogs = ref<ChatDialog[]>([])
const thread = ref<ChatHistory>()
const messages = ref<ChatMessage[]>([])
const draft = ref('')
const reason = ref('')
const report = ref<ChatMessage>()
const complaint = ref<HTMLDialogElement>()
const feed = ref<HTMLElement>()
const error = ref('')
const connectionError = ref('')
const busy = ref(false)
const loaded = ref(false)
const more = ref(false)
const olderBusy = ref(false)
let version = 0
let interval: ReturnType<typeof setInterval>
let refreshing = false

function resetReport() {
  report.value = undefined
  reason.value = ''
}
watch(report, async value => {
  if (!value) return
  error.value = ''
  await nextTick()
  complaint.value?.showModal()
})

async function refresh(force = false) {
  if (document.hidden || (!force && (refreshing || busy.value || olderBusy.value || enabled.value === false))) return
  const turn = ++version
  const id = peer.value
  refreshing = true
  try {
    const list = await request<{ dialogs: ChatDialog[] }>('dialogs')
    if (turn !== version) return
    enabled.value = true
    dialogs.value = list.dialogs
    loaded.value = true
    unread.value = list.dialogs.some(d => d.unread)
    if (!id) { connectionError.value = ''; return }
    if (!/^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id)) throw new Error('Профиль не найден.')
    const result = await request<ChatHistory>('history', { peer: id })
    if (turn !== version) return
    connectionError.value = ''
    const box = feed.value
    const atBottom = !box || box.scrollHeight - box.clientHeight - box.scrollTop < 60
    if (!thread.value) more.value = result.messages.length === 50
    const first = result.messages[0]
    if (first && messages.value.length && messages.value.at(-1)!.id < first.id) {
      messages.value = []
      more.value = true
    }
    const previous = first ? messages.value.filter(m => m.id < first.id) : []
    messages.value = previous.concat(result.messages)
    thread.value = result
    await nextTick()
    if (turn !== version) return
    if (feed.value && (force || atBottom)) feed.value.scrollTop = feed.value.scrollHeight
    const last = messages.value.at(-1)
    if (last && !document.hidden && (atBottom || force) && result.messages.some(m => m.unread)) {
      await request('read', { peer: id, message: last.id })
      if (turn !== version) return
      const dialog = dialogs.value.find(d => d.id === id)
      if (dialog) dialog.unread = false
      unread.value = dialogs.value.some(d => d.unread)
    }
  } catch (e) {
    if (turn === version) connectionError.value = (e as Error).message
  } finally {
    if (turn === version) refreshing = false
  }
}

async function older() {
  if (olderBusy.value || !messages.value.length) return
  const id = peer.value
  olderBusy.value = true
  try {
    const result = await request<ChatHistory>('history', { peer: id, before: messages.value[0]!.id })
    if (peer.value !== id || !feed.value) return
    const height = feed.value.scrollHeight
    messages.value.unshift(...result.messages)
    more.value = result.messages.length === 50
    await nextTick()
    if (feed.value) feed.value.scrollTop += feed.value.scrollHeight - height
  } catch (e) { error.value = (e as Error).message }
  finally { olderBusy.value = false }
}

async function act(action: string, fields: object = {}) {
  if (busy.value || !thread.value) return
  const id = peer.value
  error.value = ''
  busy.value = true
  try {
    await request(action, { peer: id, ...fields })
    if (peer.value !== id) return
    if (action === 'send') draft.value = ''
    if (action === 'report') complaint.value?.close()
    await refresh(true)
  } catch (e) {
    if (peer.value === id) error.value = (e as Error).message
  } finally { busy.value = false }
}
function send() {
  if (draft.value.trim() && !thread.value?.unavailable) act('send', { body: draft.value.trim() })
}
function toggleBlock() {
  if (thread.value?.blocked) return act('unblock')
  if (window.confirm('Заблокировать собеседника? Новые сообщения в обе стороны будут запрещены. История сохранится.')) act('block')
}
function submitReport() {
  if (report.value && reason.value.trim()) act('report', { message: report.value.id, reason: reason.value.trim() })
}
function resume() { refresh() }
watch(peer, () => {
  version++
  refreshing = false
  complaint.value?.close()
  resetReport()
  messages.value = []
  thread.value = undefined
  draft.value = ''
  error.value = ''
  connectionError.value = ''
  refresh(true)
})
onMounted(() => {
  refresh(true)
  interval = setInterval(resume, 5000)
  document.addEventListener('visibilitychange', resume)
})
onBeforeUnmount(() => {
  version++
  clearInterval(interval)
  document.removeEventListener('visibilitychange', resume)
})
</script>

<style scoped>
.inbox { max-width: 1160px; }
h1 { margin-bottom: 20px; font-size: 30px; }
h2 { font-size: 20px; }
.layout { display: grid; grid-template-columns: minmax(230px, 30%) 1fr; height: clamp(450px, calc(100dvh - var(--header-h) - 154px), 800px); border-radius: var(--radius-xl); overflow: hidden; background: var(--surface); border: 1px solid var(--border); }
aside { overflow: auto; border-right: 1px solid var(--border); }
aside h2 { padding: 22px; }
.dialog { display: block; padding: 18px 22px; color: var(--text); text-decoration: none; border-top: 1px solid var(--border); }
.dialog:hover, .selected { background: var(--accent-soft); }
.line, .chat-head, .composer, .meta { display: flex; align-items: center; gap: 12px; }
.line, .meta { justify-content: space-between; }
strong, .contact, article, blockquote { overflow-wrap: anywhere; }
i { width: 10px; height: 10px; flex: none; border-radius: 50%; background: #d34b37; }
.excerpt { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: 14px; margin: 4px 0; color: var(--text-2); }
time, .meta button { color: var(--text-2); font-size: 12px; }
section { min-width: 0; min-height: 0; display: flex; flex-direction: column; background: #faf8f3; }
.placeholder { display: grid; justify-items: center; gap: 10px; margin: auto; color: var(--text-2); }
.placeholder .icon { width: 44px; height: 44px; color: var(--accent); }
.chat-head { padding: 16px 20px; flex-wrap: wrap; background: var(--surface); border-bottom: 1px solid var(--border); }
.back { display: none; }
.contact { color: var(--deep); font-weight: 600; flex: 1; }
.feed { overflow-y: auto; flex: 1; padding: 18px; overflow-anchor: none; }
.earlier { display: block; margin: 0 auto 18px; }
article { width: fit-content; max-width: 80%; padding: 12px 16px; background: var(--surface); border: 1px solid var(--border); border-radius: 18px 18px 18px 4px; margin-bottom: 10px; }
.mine { background: var(--accent-soft); border-color: var(--sage); margin-left: auto; border-radius: 18px 18px 4px; }
article p, blockquote { white-space: pre-wrap; }
.meta { margin-top: 5px; flex-wrap: wrap; gap: 6px 12px; }
.meta button { border: none; text-decoration: underline; background: none; }
.composer { padding: 14px; border-top: 1px solid var(--border); background: var(--surface); }
textarea { min-width: 0; resize: none; }
.note, .notice { padding: 16px; font-size: 13px; color: var(--text-2); }
dialog { width: min(460px, 92vw); margin: auto; border: 0; border-radius: var(--radius-lg); padding: 24px; color: var(--text); background: var(--surface); }
dialog::backdrop { background: #2b251e77; }
blockquote { background: var(--surface-muted); padding: 12px; border-radius: 10px; margin: 14px 0; max-height: 130px; overflow-y: auto; }
dialog p { font-size: 14px; margin-bottom: 14px; }
.modal-actions { flex-wrap: wrap; }
@media (max-width: 720px) {
  .layout { grid-template-columns: 1fr; }
  .layout:not(.opened) section, .opened aside { display: none; }
  .back { display: flex; transform: rotate(180deg); }
  .chat-head { padding: 12px; }
  .chat-head .btn { font-size: 12px; }
  .feed { padding: 12px; }
  article { max-width: 93%; }
  .composer { padding: 10px; gap: 6px; }
  .composer button { padding: 0 10px; font-size: 12px; }
}
</style>
