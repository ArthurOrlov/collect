<template>
  <div class="container page directory">
    <NuxtLink class="btn btn-link" to="/my">Мои коллекции</NuxtLink>
    <div class="page-header">
      <h1>Пользователи <span v-if="result">· {{ result.total }}</span></h1>
      <a class="btn btn-secondary" href="/admin/reports">Жалобы на сообщения</a>
      <NuxtLink v-if="editor" class="btn btn-secondary" to="/admin/news">Управление новостями</NuxtLink>
    </div>
    <form @submit.prevent="filter">
      <input v-model="query" type="text" placeholder="Почта, имя, телефон или ID" aria-label="Поиск пользователей" maxlength="160" />
      <button class="btn btn-primary" :disabled="loading">Найти</button>
      <button v-if="search || query" type="button" class="btn btn-ghost" :disabled="loading" @click="query = ''; filter()">Сбросить</button>
    </form>
    <p v-if="loading" class="empty" role="status">Загрузка…</p>
    <div v-else-if="!result" class="empty" role="alert">
      Не удалось загрузить пользователей. <button class="btn btn-link" @click="load(page)">Повторить</button>
    </div>
    <p v-else-if="!result.users.length" class="empty">Пользователи не найдены.</p>
    <template v-else>
      <div class="scroll" tabindex="0" role="region" aria-label="Зарегистрированные пользователи">
        <table>
          <thead><tr>
            <th>Пользователь</th><th>Вход</th><th>Статус</th><th>Регистрация</th><th>Последний вход</th><th>ID</th>
          </tr></thead>
          <tbody>
            <tr v-for="person in result.users" :key="person.id">
              <td>
                <strong>{{ person.email || person.phone || 'Нет почты' }}</strong>
                <small v-if="person.name">{{ person.name }}</small>
                <small v-if="person.phone && person.email">{{ person.phone }}</small>
              </td>
              <td>{{ person.providers.map(provider => labels[provider] || provider).join(', ') || '—' }}</td>
              <td><span :class="{ active: person.confirmed && !person.blocked }">
                {{ person.blocked ? 'Заблокирован' : person.confirmed ? 'Почта подтверждена' : person.email ? 'Почта не подтверждена' : 'Без почты' }}
              </span></td>
              <td>{{ formatTime(person.created_at) }}</td>
              <td>{{ person.last_sign_in_at ? formatTime(person.last_sign_in_at) : '—' }}</td>
              <td><code>{{ person.id }}</code></td>
            </tr>
          </tbody>
        </table>
      </div>
      <nav v-if="result.total > 25" aria-label="Страницы пользователей">
        <button class="btn btn-secondary btn-sm" :disabled="page === 1" @click="load(page - 1)">Назад</button>
        {{ page }} из {{ Math.ceil(result.total / 25) }}
        <button class="btn btn-secondary btn-sm" :disabled="page * 25 >= result.total" @click="load(page + 1)">Вперёд</button>
      </nav>
    </template>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: async (to) => {
    if (!useLayeroUser().value) return navigateTo({ path: '/login', query: { next: to.path } })
    if (!await useUserDirectory().canViewUsers()) return navigateTo('/my', { replace: true })
  }
})
useSeoMeta({ title: 'Пользователи — lil collect', robots: 'noindex, nofollow' })
const { listUsers } = useUserDirectory()
const { canEditNews } = useNewsEditor()
const editor = ref(false)
const labels: Record<string, string> = { email: 'Почта', vkid: 'VK ID', yandex: 'Яндекс ID' }
const formatTime = (ts: string) => new Date(ts).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' })
const query = ref('')
const search = ref('')
const page = ref(1)
const loading = ref(true)
const result = ref<Awaited<ReturnType<typeof listUsers>>['data']>(null)
async function load(target: number) {
  loading.value = true
  page.value = target
  result.value = (await listUsers(target, search.value)).data
  loading.value = false
}
function filter() {
  if (loading.value) return
  search.value = query.value.trim()
  load(1)
}
onMounted(() => {
  canEditNews().then(value => { editor.value = value })
  load(1)
})
</script>

<style scoped>
.page-header { margin-top: 20px; flex-wrap: wrap; }
h1 span, small, code { color: var(--text-2); }
form, nav { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 20px; }
form input { flex: 1 1 280px; max-width: 430px; }
.scroll { overflow: auto; border-radius: var(--radius-lg); background: var(--surface); }
table { border-collapse: collapse; width: 100%; font-size: 14px; text-align: left; }
th, td { padding: 16px; border-bottom: 1px solid var(--border); white-space: nowrap; }
th { background: var(--accent-soft); color: var(--deep); }
small { display: block; margin-top: 4px; }
.active { color: var(--accent-ink); }
nav { margin-top: 20px; justify-content: center; }
</style>
