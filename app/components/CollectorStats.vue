<template>
  <section class="stats" aria-label="Статистика коллекционера">
    <dl>
      <div v-for="(value, label) in counts" :key="label"><dt>{{ label }}</dt><dd>{{ value }}</dd></div>
    </dl>
    <div v-if="badges.length" class="tag-list">
      <span v-for="[name, goal] in badges" :key="name" class="tag" :title="goal">★ {{ name }}</span>
    </div>
    <small v-else>Значок «Первый экспонат» появится после добавления предмета в публичную коллекцию.</small>
  </section>
</template>
<script setup lang="ts">
import type { CollectorSummary } from '~/composables/useCollector'
const props = defineProps<{ stats: CollectorSummary; collections: number }>()
const counts = computed(() => ({
  'Публичные коллекции': props.collections,
  'Предметы': props.stats.items,
  'Лайки': props.stats.likes,
  'Подписчики': props.stats.followers,
  'Подписки': props.stats.following
}))
const badges = computed(() => {
  const earned: [string, string][] = []
  if (props.stats.items) earned.push(['Первый экспонат', '1 предмет в публичной коллекции'])
  if (props.collections >= 3) earned.push(['Три витрины', '3 публичные коллекции'])
  if (props.stats.items >= 25) earned.push(['Собиратель', '25 публичных предметов'])
  if (props.stats.likes >= 10) earned.push(['Признание', '10 лайков'])
  if (props.stats.followers >= 5) earned.push(['Круг друзей', '5 подписчиков'])
  return earned
})
</script>
<style scoped>
.stats { margin: 20px 0 32px; }
dl { display: flex; flex-wrap: wrap; gap: 12px 28px; margin: 0 0 16px; }
dl div { display: flex; flex-direction: column-reverse; gap: 3px; }
dt, small { color: var(--text-2); font-size: 13px; }
dd { margin: 0; font: 600 24px var(--font-display); color: var(--accent-ink); }
.tag { background: var(--sun); color: var(--deep); padding: 5px 12px; }
</style>
