<template>
  <div class="author-contact">
    <button class="btn btn-secondary btn-sm" type="button" :disabled="loading"
      :aria-expanded="expanded" @click="toggle">
      <AppIcon name="mail" /> {{ loading ? 'Загрузка…' : 'Связаться с автором' }}
    </button>
    <template v-if="expanded">
      <p v-if="failed" role="alert">Не удалось загрузить контакты. Попробуйте ещё раз.</p>
      <div v-else-if="links.length" class="channels" role="group" aria-label="Способ связи">
        <a v-for="link in links" :key="link.key" :href="link.href" :target="link.target" rel="ugc noopener noreferrer">
          <AppIcon :name="link.icon" /> {{ link.label }}
        </a>
      </div>
      <p v-else role="status">Автор не оставил контактов</p>
    </template>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ authorId: string }>()
const db = useLayeroData()
const expanded = ref(false)
const loading = ref(false)
const failed = ref(false)
const links = ref<ReturnType<typeof profileContacts>>([])

async function toggle() {
  if (expanded.value && !failed.value) {
    expanded.value = false
    return
  }
  loading.value = true
  failed.value = false
  try {
    const profile = await fetchPublicProfile(db, props.authorId)
    links.value = profile ? profileContacts(profile) : []
    const only = links.value.length === 1 ? links.value[0] : undefined
    if (only && !only.target) {
      expanded.value = false
      window.location.href = only.href
      return
    }
  } catch {
    failed.value = true
  } finally {
    loading.value = false
  }
  expanded.value = true
}
</script>

<style scoped>
.author-contact { padding: 0 14px 14px; text-align: center; font-size: 13px; }
.btn { width: 100%; padding-inline: 8px; }
.channels { display: flex; justify-content: center; gap: 8px 14px; flex-wrap: wrap; }
.channels, p { margin: 12px 0 0; }
.channels a { display: inline-flex; gap: 5px; align-items: center; font-weight: 600; color: var(--deep); text-decoration: underline; text-underline-offset: 3px; }
</style>
