<template>
  <div class="modal-overlay" @click.self="emit('close')" @keydown.esc="emit('close')">
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="share-title">
      <h2 id="share-title" class="modal-title">{{ title }}</h2>
      <p class="modal-text">{{ description }}</p>

      <div class="share-row">
        <input ref="inputEl" :value="url" type="text" readonly aria-label="Ссылка" @focus="selectAll" />
        <button type="button" class="btn btn-primary" @click="copy">
          <AppIcon :name="copied ? 'check' : 'link'" />
          {{ copied ? 'Скопировано' : 'Копировать' }}
        </button>
      </div>

      <div class="modal-actions">
        <button v-if="canShare" type="button" class="btn btn-secondary" @click="nativeShare">
          <AppIcon name="share" />
          Отправить
        </button>
        <button type="button" class="btn btn-ghost" @click="emit('close')">Закрыть</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  url: string
  title?: string
  description?: string
}>(), {
  title: 'Поделиться профилем',
  description: 'По этой ссылке откроется ваш профиль со всеми публичными коллекциями. Приватные остаются скрытыми.'
})
const emit = defineEmits<{ close: [] }>()

const inputEl = ref<HTMLInputElement | null>(null)
const copied = ref(false)
const canShare = ref(false)
let timer: ReturnType<typeof setTimeout> | null = null

const selectAll = () => inputEl.value?.select()

const copy = async () => {
  try {
    await navigator.clipboard.writeText(props.url)
  } catch {
    inputEl.value?.select()
    document.execCommand('copy')
  }
  copied.value = true
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => { copied.value = false }, 2200)
}

const nativeShare = async () => {
  try {
    await navigator.share({ title: `${props.title} — lil collect`, url: props.url })
  } catch {
    return
  }
}

onMounted(() => {
  canShare.value = typeof navigator.share === 'function'
  inputEl.value?.select()
})

onBeforeUnmount(() => {
  if (timer) clearTimeout(timer)
})
</script>

<style scoped>
.share-row {
  display: flex;
  gap: 8px;
}
.share-row input { flex: 1; min-width: 0; color: var(--text-2); }
.modal-actions { margin-top: 20px; }
</style>
