<template>
  <div ref="root" class="picker">
    <div
      class="control"
      :class="{ open }"
      tabindex="0"
      role="combobox"
      aria-haspopup="tree"
      :aria-expanded="open"
      @click="toggleOpen"
      @keydown.enter.self.prevent="toggleOpen"
      @keydown.space.self.prevent="toggleOpen"
    >
      <template v-if="modelValue.length">
        <span v-for="tag in modelValue" :key="tag" class="chip">
          <span v-if="parentOf(tag)" class="chip-parent">{{ parentOf(tag) }}</span>
          <span class="chip-label">{{ leafOf(tag) }}</span>
          <button
            type="button"
            class="chip-x"
            :aria-label="`Удалить тег ${tag}`"
            @click.stop="remove(tag)"
          >×</button>
        </span>
      </template>
      <span v-else class="control-placeholder">Выберите теги из списка</span>

      <svg class="chevron" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="m5 8 5 5 5-5" />
      </svg>
    </div>

    <Teleport to="body">
    <div v-if="open" ref="panelEl" class="panel" :style="panelStyle">
      <div class="search">
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="9" cy="9" r="5.5" />
          <path d="m13.5 13.5 3.5 3.5" />
        </svg>
        <input
          ref="searchEl"
          v-model="query"
          type="text"
          autocomplete="off"
          placeholder="Найти тег или создать свой"
          @keydown="onKeydown"
        />
      </div>

      <ul ref="listEl" class="rows" role="tree">
        <li
          v-for="(row, i) in rows"
          :key="row.key"
          :data-row="i"
          class="row"
          :class="{ active: i === active, selected: row.selected, create: row.create }"
          :style="{ paddingLeft: 10 + row.depth * 20 + 'px' }"
          role="treeitem"
          :aria-selected="row.selected"
          @mousedown.prevent
          @mouseenter="active = i"
          @click="onRow(row)"
        >
          <button
            v-if="row.hasChildren"
            type="button"
            class="expander"
            :class="{ expanded: row.expanded }"
            tabindex="-1"
            :aria-label="row.expanded ? 'Свернуть' : 'Развернуть'"
            @click.stop="toggleExpand(row.key)"
          >
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m8 5 5 5-5 5" />
            </svg>
          </button>
          <span v-else class="expander-spacer" />

          <template v-if="row.create">
            <span class="row-label">Создать тег «{{ row.label }}»</span>
          </template>
          <template v-else>
            <span class="box" :class="{ checked: row.selected }" aria-hidden="true">
              <svg v-if="row.selected" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="m4.5 10.5 3.5 3.5 7.5-8" />
              </svg>
            </span>
            <span class="row-label">{{ row.label }}</span>
            <span v-if="row.inside && !row.selected" class="dot" title="Внутри есть выбранные теги" />
            <span v-if="row.hint" class="row-hint">{{ row.hint }}</span>
          </template>
        </li>

        <li v-if="!rows.length" class="no-rows">Ничего не найдено</li>
      </ul>

      <div class="foot">
        <template v-if="atLimit">Достигнут максимум — {{ MAX_TAGS }} тегов</template>
        <template v-else>
          Выбрано {{ modelValue.length }} из {{ MAX_TAGS }} · свой тег: «Раздел / Подраздел»
        </template>
      </div>
    </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import type { TagNode } from '~/utils/taxonomy'

interface Row {
  key: string
  path: string
  label: string
  depth: number
  hasChildren: boolean
  expanded: boolean
  selected: boolean
  inside: boolean
  hint?: string
  create?: boolean
}

const props = defineProps<{
  modelValue: string[]
  extraTags?: string[]
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string[]]
}>()

const root = ref<HTMLElement | null>(null)
const panelEl = ref<HTMLElement | null>(null)
const panelStyle = ref<Record<string, string>>({})
const searchEl = ref<HTMLInputElement | null>(null)
const listEl = ref<HTMLElement | null>(null)

const open = ref(false)
const query = ref('')
const active = ref(-1)
const expanded = reactive(new Set<string>())

const SEP_KEY = tagKey(TAG_SEPARATOR)

const selectedKeys = computed(() => new Set(props.modelValue.map(t => tagKey(canonicalTag(t)))))
const atLimit = computed(() => props.modelValue.length >= MAX_TAGS)

const hasSelectedInside = (path: string) => {
  const prefix = tagKey(path) + SEP_KEY
  for (const k of selectedKeys.value) if (k.startsWith(prefix)) return true
  return false
}

const parentOf = (tag: string) => tagSegments(tag).slice(0, -1).join(' › ')
const leafOf = (tag: string) => tagSegments(tag).at(-1) ?? tag

const rows = computed<Row[]>(() => {
  const list: Row[] = []
  const q = tagKey(query.value.trim())

  if (q) {
    const byPath = q.includes('/')
    const normalizedQ = tagKey(normalizeTag(query.value))

    for (const n of FLAT_TAGS) {
      const hay = byPath ? tagKey(n.path) : tagKey(n.label)
      if (!hay.includes(byPath ? normalizedQ : q)) continue
      list.push({
        key: tagKey(n.path),
        path: n.path,
        label: n.label,
        depth: 0,
        hasChildren: false,
        expanded: false,
        selected: selectedKeys.value.has(tagKey(n.path)),
        inside: false,
        hint: n.depth ? n.segments.slice(0, -1).join(' › ') : undefined
      })
      if (list.length >= 40) break
    }

    for (const extra of props.extraTags ?? []) {
      const canonical = canonicalTag(extra)
      if (!canonical || !tagKey(canonical).includes(byPath ? normalizedQ : q)) continue
      if (list.some(r => r.key === tagKey(canonical))) continue
      list.push({
        key: tagKey(canonical),
        path: canonical,
        label: leafOf(canonical),
        depth: 0,
        hasChildren: false,
        expanded: false,
        selected: selectedKeys.value.has(tagKey(canonical)),
        inside: false,
        hint: parentOf(canonical) || undefined
      })
    }

    const typed = canonicalTag(query.value)
    if (typed && !list.some(r => r.key === tagKey(typed)) && !isTaxonomyTag(typed)) {
      list.push({
        key: `create:${tagKey(typed)}`,
        path: typed,
        label: typed,
        depth: 0,
        hasChildren: false,
        expanded: false,
        selected: false,
        inside: false,
        create: true
      })
    }
    return list
  }

  const walk = (nodes: TagNode[], parents: string[]) => {
    for (const node of nodes) {
      const segments = [...parents, node.label]
      const path = joinSegments(segments)
      const key = tagKey(path)
      const hasChildren = !!node.children?.length
      const isOpen = expanded.has(key)
      list.push({
        key,
        path,
        label: node.label,
        depth: parents.length,
        hasChildren,
        expanded: isOpen,
        selected: selectedKeys.value.has(key),
        inside: hasSelectedInside(path)
      })
      if (hasChildren && isOpen) walk(node.children!, segments)
    }
  }
  walk(TAG_TREE, [])
  return list
})

watch(query, () => { active.value = -1 })
watch(active, async (i) => {
  if (i < 0) return
  await nextTick()
  listEl.value?.querySelector(`[data-row="${i}"]`)?.scrollIntoView({ block: 'nearest' })
})

function emitValue(next: string[]) {
  emit('update:modelValue', next)
}

function select(path: string) {
  const key = tagKey(path)

  if (selectedKeys.value.has(key)) {
    emitValue(props.modelValue.filter(t => tagKey(canonicalTag(t)) !== key))
    return
  }

  const kept = props.modelValue.filter((t) => {
    const k = tagKey(canonicalTag(t))
    return !key.startsWith(k + SEP_KEY)
  })
  if (kept.length >= MAX_TAGS) return
  emitValue([...kept, path])
}

function onRow(row: Row) {
  select(row.path)
  if (row.create) query.value = ''
}

function remove(tag: string) {
  emitValue(props.modelValue.filter(t => t !== tag))
}

function toggleExpand(key: string) {
  if (expanded.has(key)) expanded.delete(key)
  else expanded.add(key)
}

function expandSelected() {
  for (const tag of props.modelValue) {
    const segments = tagSegments(canonicalTag(tag))
    for (let i = 1; i < segments.length; i++) {
      expanded.add(tagKey(joinSegments(segments.slice(0, i))))
    }
  }
}

const PANEL_HEIGHT = 380

function updatePosition() {
  const control = root.value?.querySelector<HTMLElement>('.control')
  if (!control) return
  const r = control.getBoundingClientRect()
  const below = window.innerHeight - r.bottom - 12
  const above = r.top - 12
  const flip = below < PANEL_HEIGHT && above > below
  const style: Record<string, string> = {
    left: `${r.left}px`,
    width: `${r.width}px`
  }
  if (flip) style.bottom = `${window.innerHeight - r.top + 6}px`
  else style.top = `${r.bottom + 6}px`
  panelStyle.value = style
}

async function openPanel() {
  updatePosition()
  open.value = true
  query.value = ''
  active.value = -1
  expandSelected()
  await nextTick()
  searchEl.value?.focus()
}

function closePanel() {
  open.value = false
  query.value = ''
}

function toggleOpen() {
  if (open.value) closePanel()
  else openPanel()
}

function onKeydown(e: KeyboardEvent) {
  const count = rows.value.length

  if (e.key === 'ArrowDown') {
    e.preventDefault()
    if (count) active.value = (active.value + 1) % count
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    if (count) active.value = active.value <= 0 ? count - 1 : active.value - 1
  } else if (e.key === 'ArrowRight' && !query.value) {
    const row = rows.value[active.value]
    if (row?.hasChildren && !row.expanded) { e.preventDefault(); toggleExpand(row.key) }
  } else if (e.key === 'ArrowLeft' && !query.value) {
    const row = rows.value[active.value]
    if (row?.hasChildren && row.expanded) { e.preventDefault(); toggleExpand(row.key) }
  } else if (e.key === 'Enter') {
    e.preventDefault()
    const row = rows.value[active.value >= 0 ? active.value : query.value.trim() ? 0 : -1]
    if (row) onRow(row)
  } else if (e.key === 'Escape') {
    e.preventDefault()
    e.stopPropagation()
    closePanel()
    root.value?.querySelector<HTMLElement>('.control')?.focus()
  } else if (e.key === 'Backspace' && !query.value && props.modelValue.length) {
    remove(props.modelValue[props.modelValue.length - 1]!)
  }
}

const onOutside = (e: MouseEvent) => {
  const target = e.target as Node
  if (open.value && root.value && !root.value.contains(target) && !panelEl.value?.contains(target)) closePanel()
}

const onViewportChange = () => { if (open.value) updatePosition() }

watch(() => props.modelValue.length, async () => {
  if (!open.value) return
  await nextTick()
  updatePosition()
})

onMounted(() => {
  document.addEventListener('mousedown', onOutside)
  window.addEventListener('resize', onViewportChange)
  window.addEventListener('scroll', onViewportChange, true)
})
onBeforeUnmount(() => {
  document.removeEventListener('mousedown', onOutside)
  window.removeEventListener('resize', onViewportChange)
  window.removeEventListener('scroll', onViewportChange, true)
})
</script>

<style scoped>
.picker { position: relative; }

.control {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  min-height: 40px;
  padding: 5px 34px 5px 8px;
  background: var(--surface-muted);
  border: 1px solid transparent;
  border-radius: var(--radius);
  cursor: pointer;
  transition: border-color .15s, box-shadow .15s;
}
.control:hover { background: var(--surface); }
.control:focus-visible,
.control.open {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-ring);
}

.control-placeholder {
  padding-left: 4px;
  font-size: 14px;
  color: var(--text-3);
}

.chevron {
  position: absolute;
  right: 10px;
  top: 50%;
  width: 16px;
  height: 16px;
  margin-top: -8px;
  color: var(--text-3);
  transition: transform .15s;
  pointer-events: none;
}
.control.open .chevron { transform: rotate(180deg); }

.chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  max-width: 100%;
  padding: 2px 4px 2px 8px;
  background: var(--accent-soft);
  border-radius: 4px;
  font-size: 13px;
  line-height: 1.5;
  color: var(--accent-ink);
}
.chip-parent { color: var(--text-3); }
.chip-parent::after { content: '›'; margin-left: 4px; }
.chip-x {
  width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  border-radius: 3px;
  font-size: 16px;
  line-height: 1;
  color: var(--text-2);
}
.chip-x:hover { background: rgba(124, 179, 146, 0.14); color: var(--accent-ink); }

.panel {
  position: fixed;
  z-index: 300;
  background: var(--surface);
  border: 0;
  border-radius: var(--radius);
  box-shadow: 0 10px 32px rgba(0, 0, 0, 0.12);
  overflow: hidden;
}

.search {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 12px;
  border-bottom: 1px solid var(--border);
}
.search svg { width: 16px; height: 16px; flex: none; color: var(--text-3); }
.search input[type="text"],
.search input[type="text"]:focus {
  height: 42px;
  padding: 0;
  border: none;
  border-radius: 0;
  box-shadow: none;
  background: transparent;
}

.rows {
  list-style: none;
  max-height: 280px;
  overflow-y: auto;
  padding: 4px;
}

.row {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 34px;
  padding: 4px 10px 4px 10px;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  user-select: none;
}
.row.active { background: var(--surface-muted); }
.row.create { color: var(--accent-ink); }

.expander,
.expander-spacer {
  flex: none;
  width: 20px;
  height: 20px;
}
.expander {
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  border-radius: 4px;
  color: var(--text-3);
}
.expander:hover { background: var(--border); color: var(--text); }
.expander svg { width: 14px; height: 14px; transition: transform .15s; }
.expander.expanded svg { transform: rotate(90deg); }

.box {
  flex: none;
  width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--border-strong);
  border-radius: 4px;
  background: var(--surface);
  color: var(--deep);
}
.box.checked { background: var(--accent); border-color: var(--accent); }
.box svg { width: 12px; height: 12px; }

.row-label { flex: 0 1 auto; min-width: 0; }
.row-hint {
  margin-left: auto;
  padding-left: 12px;
  font-size: 12px;
  color: var(--text-3);
  white-space: nowrap;
}
.dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent);
}

.no-rows {
  padding: 20px 12px;
  text-align: center;
  font-size: 13px;
  color: var(--text-3);
}

.foot {
  padding: 8px 14px;
  border-top: 1px solid var(--border);
  background: var(--surface-muted);
  font-size: 12px;
  color: var(--text-3);
}
</style>
