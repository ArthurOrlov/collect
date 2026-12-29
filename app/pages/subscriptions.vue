<template>
  <div class="container page subscriptions">
    <NuxtLink class="back" to="/my"><AppIcon name="arrow" /> Мой профиль</NuxtLink>
    <h1>Мои подписки</h1>
    <p v-if="loading" role="status">Загрузка…</p>
    <p v-else-if="failed" class="form-error" role="alert">
      Не удалось загрузить подписки. <button class="btn btn-link" @click="load">Повторить</button>
    </p>
    <div v-else-if="!people.length" class="empty">
      Вы пока ни на кого не подписаны.
      <div><NuxtLink to="/search" class="btn btn-secondary">Найти коллекции</NuxtLink></div>
    </div>
    <ul v-else>
      <li v-for="person in people" :key="person.id">
        <NuxtLink :to="collectorPath(person.id, person.username)">
          <span class="avatar"><ProfileAvatar :file="person.avatar || ''" :initial="person.name?.charAt(0)" /></span>
          <span>{{ person.name || (person.username ? '@' + person.username : 'Коллекционер #' + person.id.slice(0, 4)) }}
            <small v-if="person.username && person.name">@{{ person.username }}</small>
          </span>
          <AppIcon name="arrow" />
        </NuxtLink>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
useSeoMeta({ title: 'Мои подписки — lil collect', robots: 'noindex, nofollow' })
interface Subscription {
  id: string
  name: string | null
  username: string | null
  avatar: string | null
}
const db = useLayeroData()
const people = ref<Subscription[]>([])
const loading = ref(true)
const failed = ref(false)
async function load() {
  loading.value = true
  const { data, error } = await db<Subscription[]>('rpc/my_subscriptions', { method: 'POST', body: {} })
  failed.value = !!error || !Array.isArray(data)
  people.value = data ?? []
  loading.value = false
}
onMounted(load)
</script>

<style scoped>
.subscriptions { max-width: 860px; }
ul { list-style: none; padding: 0; margin: 24px 0; display: grid; gap: 12px; }
li a { display: flex; gap: 16px; align-items: center; padding: 14px; background: var(--surface); border-radius: var(--radius-lg); color: var(--deep); font-weight: 600; overflow-wrap: anywhere; }
li a:hover { background: var(--accent-soft); }
.avatar { flex: none; display: grid; place-items: center; border-radius: 50%; width: 52px; height: 52px; background: var(--sage); }
small { display: block; font-weight: 400; color: var(--text-2); }
li a > .icon { flex: none; margin-left: auto; }
</style>
