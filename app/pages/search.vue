<template>
  <div class="container page">
    <div class="page-header">
      <div>
        <h1>Поиск коллекций</h1>
        <p class="page-sub">Выберите тег, и мы покажем коллекции других коллекционеров по этой теме.</p>
      </div>
    </div>

    <TagFilter v-if="loaded" v-model="selectedPath" :collections="all" />
    <div v-else class="filter-skeleton" aria-hidden="true">
      <span v-for="n in 7" :key="n" class="sk sk-pill" />
    </div>

    <p v-if="loaded && all.length" class="found">
      {{ selectedPath.length ? `По тегу «${selectedPath.join(' › ')}»` : 'Все публичные коллекции' }}:
      {{ results.length }}
    </p>

    <div v-if="!loaded" class="grid" role="status" aria-label="Загрузка коллекций">
      <div v-for="n in 8" :key="n" class="sk-card" aria-hidden="true">
        <span class="sk sk-img" />
        <span class="sk sk-line" />
        <span class="sk sk-line short" />
      </div>
    </div>

    <div v-else-if="all.length === 0" class="empty">Пока нет публичных коллекций.</div>

    <div v-else-if="results.length === 0" class="empty">
      В этой категории пока нет коллекций.
      <button type="button" class="btn btn-secondary" @click="selectedPath = []">Показать все</button>
    </div>

    <div v-else class="grid">
      <CollectionCard v-for="c in results" :key="c.id" :collection="c" />
    </div>
  </div>
</template>

<script setup lang="ts">
const { recommended, fetchRecommendedCollections } = useCollections()

useHead({ title: 'Поиск коллекций — lil collect' })

const loaded = ref(false)
const selectedPath = ref<string[]>([])

const all = computed(() => recommended.value)

const results = computed(() =>
  all.value.filter(c => (c.tags ?? []).some(t => matchesPrefix(t, selectedPath.value)))
)

onMounted(async () => {
  await fetchRecommendedCollections()
  loaded.value = true
})
</script>

<style scoped>
.found { margin-bottom: 16px; font-size: 13px; color: var(--text-3); }

.filter-skeleton { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 28px; }
.sk {
  display: block;
  background: linear-gradient(90deg, var(--surface-muted) 25%, var(--bg-soft) 50%, var(--surface-muted) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.3s ease-in-out infinite;
}
.sk-pill { width: 84px; height: 34px; border-radius: var(--pill); }
.sk-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
}
.sk-img { aspect-ratio: 4 / 3; border-radius: var(--radius); }
.sk-line { height: 14px; border-radius: 7px; }
.sk-line.short { width: 60%; }

@keyframes shimmer {
  from { background-position: 200% 0; }
  to { background-position: -200% 0; }
}

@media (prefers-reduced-motion: reduce) {
  .sk { animation: none; }
}
</style>
