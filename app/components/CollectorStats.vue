<template>
  <section class="stats" aria-label="Статистика коллекционера">
    <dl>
      <div v-for="entry in counts" :key="entry.label">
        <dt><AppIcon :name="entry.icon" />{{ entry.label }}</dt>
        <dd>{{ entry.value }}</dd>
      </div>
    </dl>
    <div class="achievements">
      <div class="heading">
        <h2>Достижения <span>{{ awards.earned.length }} / {{ awards.goals.length }}</span></h2>
        <NuxtLink :to="awards.path" class="all">Все достижения <AppIcon name="arrow" /></NuxtLink>
      </div>
      <div v-if="awards.earned.length" class="tag-list">
        <NuxtLink v-for="goal in awards.earned" :key="goal.id" :to="awards.path + '#' + goal.id" :title="goal.description">
          <AchievementBadge :name="goal.name" />
        </NuxtLink>
      </div>
      <p v-else>Первая публичная коллекция принесёт награду «Первая витрина».</p>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { CollectorSummary } from '~/composables/useCollector'
import type { CollectorAchievements } from '~/utils/achievements'
const props = defineProps<{ stats: CollectorSummary; collections: number; awards: CollectorAchievements }>()
const counts = computed(() => [
  { label: 'Публичные коллекции', value: props.collections, icon: 'layers' },
  { label: 'Предметы', value: props.stats.items, icon: 'tag' },
  { label: 'Лайки', value: props.stats.likes, icon: 'heart' },
  { label: 'Подписчики', value: props.stats.followers, icon: 'people' },
  { label: 'Подписки', value: props.stats.following, icon: 'compass' }
])
</script>

<style scoped>
.stats { margin: 28px 0 40px; }
dl { display: grid; grid-template-columns: repeat(5, 1fr); gap: 12px; }
dl div { position: relative; display: flex; flex-direction: column-reverse; justify-content: flex-end; gap: 6px; padding: 18px; border-radius: var(--radius-lg); background: var(--accent-soft); }
dl div:nth-child(2) { background: #e4eff7; }
dl div:nth-child(3) { background: #fbe4df; }
dl div:nth-child(4) { background: #ede6f5; }
dl div:nth-child(5) { background: #fcebcf; }
dt { font-size: 13px; line-height: 1.4; }
.icon { width: 18px; height: 18px; }
dt .icon { position: absolute; top: 16px; right: 14px; opacity: .7; width: 23px; height: 23px; }
dd { margin: 0; font: 600 30px/1.1 var(--font-display); font-variant-numeric: tabular-nums; }
.achievements { margin-top: 16px; background: var(--surface); padding: clamp(18px, 3vw, 30px); border: 1px solid var(--border); border-radius: var(--radius-xl); }
.heading, .all { display: flex; align-items: center; gap: 8px; }
.heading { justify-content: space-between; flex-wrap: wrap; }
h2 { font-size: 21px; }
h2 span { font: 500 14px var(--font); margin-left: 6px; color: var(--text-2); }
.all { color: var(--accent-ink); font-size: 14px; font-weight: 600; }
.all:hover { text-decoration: underline; }
.tag-list { gap: 25px 22px; margin: 28px 0 5px 8px; }
.tag-list a { border-radius: var(--pill); transition: transform .18s; }
.tag-list a:hover { transform: translateY(-2px); }
p { margin-top: 16px; font-size: 14px; color: var(--text-2); }
@media (max-width: 760px) {
  dl { grid-template-columns: repeat(4, 1fr); gap: 8px; }
  dl div { grid-column: span 2; padding: 14px; }
  dl div:first-child { grid-column: 1 / -1; }
  dd { font-size: 25px; }
}
</style>
