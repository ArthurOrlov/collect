<template>
  <div class="container page achievements-page">
    <NuxtLink class="back" :to="back"><AppIcon name="arrow" /> {{ owner ? 'Мой профиль' : 'Профиль коллекционера' }}</NuxtLink>
    <h1>Достижения</h1>
    <section class="summary" aria-label="Прогресс коллекционера">
      <div class="intro">
        <span class="avatar"><ProfileAvatar :file="profile.avatar" :initial="profile.name.charAt(0).toUpperCase()" /></span>
        <div>
          <h2>{{ profile.name }}</h2>
          <p>{{ awards.rank.name }}</p>
        </div>
        <strong>{{ awards.earned.length }} из {{ awards.goals.length }}</strong>
      </div>
      <progress :value="awards.earned.length" :max="awards.goals.length" aria-label="Получено достижений" />
      <ol aria-label="Статусы по количеству наград">
        <li v-for="rank in collectorRanks" :key="rank.minimum" :aria-current="rank === awards.rank ? 'step' : undefined"
          :class="{ reached: awards.earned.length >= rank.minimum }">
          <span>{{ rank.minimum }}</span>{{ rank.name }}
        </li>
      </ol>
    </section>
    <p class="hint">Статус зависит от числа полученных наград. Для наград за коллекции, предметы и лайки учитываются только публичные коллекции.</p>
    <div class="goals">
      <article v-for="goal in awards.goals" :id="goal.id" :key="goal.id" :class="{ earned: goal.earned, selected: selected === '#' + goal.id }">
        <h2><AchievementBadge :name="goal.name" :locked="!goal.earned" /></h2>
        <p>{{ goal.description }}</p>
        <div class="meter">
          <span v-if="goal.earned"><AppIcon name="check" /> Получено</span>
          <span v-else>Прогресс</span>
          <b>{{ goal.progress }} / {{ goal.target }}</b>
        </div>
        <progress :value="goal.progress" :max="goal.target" :aria-label="goal.name" />
      </article>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const selected = ref('')
onMounted(() => { selected.value = route.hash })
watch(() => route.hash, hash => { selected.value = hash })
const db = useLayeroData()
const { summary } = useCollector()
const { fetchPublicCollectionsByUser } = useCollections()
const user = useLayeroUser()
const profile = await usePublicRecord('achievements', async id => {
  const [stats, details, collections] = await Promise.all([
    summary(id), fetchPublicProfile(db, id), fetchPublicCollectionsByUser(id)
  ])
  if (!stats) {
    if (details) throw new Error('Не удалось получить статистику')
    return null
  }
  return {
    stats,
    name: details?.name || 'Коллекционер #' + id.slice(0, 4),
    avatar: details?.avatar_file || '',
    collections: collections.length
  }
})
const awards = collectorAchievements(profile.stats, profile.collections)
const owner = computed(() => user.value?.id === profile.stats.id)
const back = computed(() => owner.value ? '/my' : collectorPath(profile.stats.id, profile.stats.username))
useSeoMeta({ title: 'Достижения · ' + profile.name + ' — lil collect', robots: 'noindex, follow' })
</script>

<style scoped>
.achievements-page { max-width: 1160px; }
.back, .intro, .meter, .meter span, li { display: flex; align-items: center; gap: 8px; }
.back { width: fit-content; color: var(--accent-ink); margin-bottom: 20px; font-size: 14px; }
.back .icon { transform: rotate(180deg); }
h1 { margin-bottom: 22px; font-size: clamp(30px, 4vw, 42px); }
.summary { padding: clamp(20px, 3vw, 34px); border-radius: var(--radius-xl); background: var(--accent-soft); color: var(--deep); }
.intro { gap: 14px; }
.avatar { flex: none; display: grid; place-items: center; height: 56px; width: 56px; border-radius: 50%; background: var(--surface); font-size: 24px; }
.intro h2 { font-size: 21px; overflow-wrap: anywhere; }
.intro p { font-size: 14px; margin-top: 3px; }
strong { margin-left: auto; font-size: 24px; white-space: nowrap; }
progress { display: block; width: 100%; height: 8px; border: 0; border-radius: 12px; overflow: hidden; background: var(--surface-muted); accent-color: var(--accent-ink); }
progress::-webkit-progress-bar { background: transparent; }
progress::-webkit-progress-value { background: var(--accent); border-radius: 12px; }
progress::-moz-progress-bar { background: var(--accent); }
.summary progress { margin: 22px 0; height: 12px; background: var(--surface); }
.summary progress::-webkit-progress-value { background: var(--accent-ink); }
ol { display: grid; grid-template-columns: repeat(5, 1fr); gap: 12px; padding: 0; }
li { font-size: 12px; color: var(--text-2); }
li span { display: grid; place-items: center; flex: none; width: 30px; height: 30px; border-radius: 50%; background: var(--surface); font-weight: 600; }
.reached { color: var(--deep); }
.reached span { background: var(--deep); color: white; }
li[aria-current] { font-weight: 600; }
li[aria-current] span { background: var(--sun); color: var(--text); }
.hint { color: var(--text-2); margin: 20px 0 26px; font-size: 14px; line-height: 1.65; }
.goals { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; }
article { display: flex; flex-direction: column; padding: 28px 22px 22px; border-radius: var(--radius-lg); border: 1px solid var(--border); background: var(--surface); scroll-margin-top: calc(var(--header-h) + 18px); }
article:target, article.selected { outline: 3px solid var(--accent); }
article h2 { margin-left: 6px; font-size: 14px; }
article p { margin: 20px 0 22px; font-size: 15px; line-height: 1.55; }
.meter { margin: auto 0 10px; justify-content: space-between; font-size: 13px; color: var(--text-2); }
.earned .meter { color: var(--accent-ink); font-weight: 600; }
.meter .icon { width: 16px; height: 16px; }
@media (max-width: 980px) {
  ol { grid-template-columns: repeat(3, 1fr); }
  .goals { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 660px) {
  ol, .goals { grid-template-columns: 1fr; }
  .intro { flex-wrap: wrap; }
  .intro div { flex: 1; min-width: 130px; }
  strong { font-size: 18px; margin-left: 0; }
  li { font-size: 13px; }
}
</style>
