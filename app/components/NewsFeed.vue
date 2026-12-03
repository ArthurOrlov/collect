<template>
  <div class="feed">
    <div v-if="!loaded" class="empty">Загрузка...</div>
    <div v-else-if="items.length === 0" class="empty">Пока нет новостей.</div>

    <template v-else>
      <div ref="scroller" class="scroller" @scroll.passive="update">
        <div v-for="item in items" :key="item.id" class="cell">
          <NewsCard :item="item" />
        </div>
      </div>

      <div class="controls">
        <NuxtLink to="/news" class="btn btn-link">Все новости</NuxtLink>

        <div class="arrows">
          <button type="button" class="arrow" aria-label="Назад" :disabled="atStart" @click="scrollBy(-1)">
            <AppIcon name="arrow" class="flip" />
          </button>
          <button type="button" class="arrow" aria-label="Вперёд" :disabled="atEnd" @click="scrollBy(1)">
            <AppIcon name="arrow" />
          </button>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { NewsItem } from '~/composables/useNews'

const { fetchLatestNews } = useNews()

const items = ref<NewsItem[]>([])
const loaded = ref(false)
const scroller = ref<HTMLElement | null>(null)
const atStart = ref(true)
const atEnd = ref(true)

const update = () => {
  const el = scroller.value
  if (!el) return
  atStart.value = el.scrollLeft <= 2
  atEnd.value = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2
}

const scrollBy = (dir: 1 | -1) => {
  const el = scroller.value
  if (!el) return
  el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: 'smooth' })
}

onMounted(async () => {
  items.value = await fetchLatestNews()
  loaded.value = true
  await nextTick()
  update()
})
</script>

<style scoped>
.scroller {
  display: flex;
  gap: 20px;
  padding: 8px 0 16px;
  margin: -8px 0 0;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
}
.scroller::-webkit-scrollbar { display: none; }

.cell {
  flex: 0 0 calc((100% - 60px) / 4);
  min-width: 0;
  scroll-snap-align: start;
}

.controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-top: 12px;
}
.arrows { display: flex; gap: 8px; }
.arrow {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  background: var(--surface);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius);
  color: var(--text);
  transition: background .25s, color .25s, border-color .25s, transform .12s;
}
.arrow .icon { width: 18px; height: 18px; }
.arrow .flip { transform: scaleX(-1); }
.arrow:hover:not(:disabled) { background: var(--text); border-color: var(--text); color: #fff; }
.arrow:active:not(:disabled) { transform: scale(.92); }
.arrow:disabled { opacity: .35; cursor: default; }

@media (max-width: 1100px) {
  .cell { flex-basis: calc((100% - 40px) / 3); }
}
@media (max-width: 800px) {
  .cell { flex-basis: calc((100% - 20px) / 2); }
}
@media (max-width: 760px) {
  .scroller { gap: 12px; margin-left: -20px; margin-right: -20px; padding-left: 20px; padding-right: 20px; scroll-padding: 0 20px; }
  .cell { flex-basis: min(76vw, 300px); }
  .arrows { display: none; }
}
</style>
