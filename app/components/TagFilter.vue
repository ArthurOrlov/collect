<template>
  <div v-if="levels.length" class="filter">
    <div v-for="(level, depth) in levels" :key="depth" class="filter-row">
      <button
        v-if="depth === 0"
        type="button"
        class="pill"
        :class="{ active: modelValue.length === 0 }"
        @click="emit('update:modelValue', [])"
      >Все</button>

      <button
        v-for="opt in level"
        :key="opt.label"
        type="button"
        class="pill"
        :class="{ active: isActive(depth, opt.label) }"
        @click="choose(depth, opt.label)"
      >
        {{ opt.label }}
        <span class="count">{{ opt.count }}</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Collection } from '~/composables/useCollections'

const props = defineProps<{
  collections: Collection[]
  modelValue: string[]
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string[]]
}>()

const MAX_ROOT_OPTIONS = 14

const levels = computed(() => {
  const tagLists = props.collections.map(c => c.tags)
  const rows: Array<Array<{ label: string; count: number }>> = []

  for (let depth = 0; depth <= props.modelValue.length; depth++) {
    const options = nextLevelOptions(tagLists, props.modelValue.slice(0, depth))
    if (!options.length) break
    rows.push(depth === 0 ? options.slice(0, MAX_ROOT_OPTIONS) : options)
  }
  return rows
})

const isActive = (depth: number, label: string) =>
  props.modelValue[depth] !== undefined && tagKey(props.modelValue[depth]!) === tagKey(label)

const choose = (depth: number, label: string) => {
  const prefix = props.modelValue.slice(0, depth)
  emit('update:modelValue', isActive(depth, label) ? prefix : [...prefix, label])
}
</script>

<style scoped>
.filter { margin-bottom: 28px; }

.filter-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 8px;
}
.filter-row:nth-child(n + 2) { padding-left: 16px; }

.pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 34px;
  padding: 0 16px;
  background: var(--surface-muted);
  border: 0;
  border-radius: var(--pill);
  font-size: 13px;
  color: var(--text-2);
  transition: background .25s, color .25s, transform .2s, box-shadow .25s;
}
.pill:hover { background: var(--sage); color: var(--text); }
.pill:active { transform: scale(.96); }
.pill.active {
  background: var(--accent);
  color: var(--deep);
  box-shadow: 0 6px 16px rgba(124, 179, 146, 0.28);
}
.count { font-size: 12px; opacity: .6; }
</style>

<style>
@media (max-width: 760px) {
  .filter-row {
    flex-wrap: nowrap;
    overflow-x: auto;
    margin-right: -20px;
    padding-right: 20px;
    scrollbar-width: none;
  }
  .filter-row::-webkit-scrollbar { display: none; }
  .filter-row .pill { flex: none; }
}
</style>
