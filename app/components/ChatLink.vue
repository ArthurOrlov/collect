<template>
  <a v-if="enabled" class="chat-link" href="/messages" :aria-label="unread ? 'Сообщения, есть непрочитанные' : 'Сообщения'" title="Сообщения">
    <AppIcon name="chat" />
    <span v-if="unread" />
  </a>
</template>

<script setup lang="ts">
const { request, enabled, unread } = useChat()
const route = useRoute()
const user = useLayeroUser()
let timer: ReturnType<typeof setInterval>
let busy = false
async function check() {
  const id = user.value?.id
  if (busy || !id || document.hidden || (route.name === 'messages' && enabled.value !== false)) return
  busy = true
  try {
    const status = await request<{ enabled: boolean; unread: boolean }>('status')
    if (id !== user.value?.id) return
    enabled.value = status.enabled
    unread.value = status.unread
  } catch {
    // A temporary connection failure shouldn't clear an unread indicator.
  } finally { busy = false }
}
onMounted(() => {
  check()
  timer = setInterval(check, 20000)
  document.addEventListener('visibilitychange', check)
})
onBeforeUnmount(() => {
  enabled.value = null
  unread.value = false
  clearInterval(timer)
  document.removeEventListener('visibilitychange', check)
})
</script>
<style scoped>
.chat-link { position: relative; display: grid; place-items: center; flex: none; width: 40px; height: 40px; border-radius: 50%; color: var(--deep); }
.chat-link:hover { background: var(--accent-soft); }
.icon { width: 25px; height: 25px; }
span { position: absolute; top: 5px; right: 3px; width: 13px; height: 13px; border: 2px solid var(--surface); background: #d34b37; border-radius: 50%; }
</style>
