<template>
  <div class="container page legal">
    <h1>{{ title }}</h1>
    <p class="legal-date">Редакция от {{ updated }}</p>
    <slot />
  </div>
</template>

<script setup lang="ts">
defineProps<{ title: string }>()
const updated = '9 декабря 2026 г.'
</script>

<style scoped>
.legal { max-width: 820px; padding-top: calc(var(--header-h) + 32px); padding-bottom: 72px; }
.legal-date { margin: 8px 0 32px; font-size: 13px; color: var(--text-3); }
.legal :deep(h2) { margin: 32px 0 10px; font-size: 20px; }
.legal :deep(p),
.legal :deep(li) { font-size: 15px; line-height: 1.75; color: var(--text-2); }
.legal :deep(p) { margin-bottom: 10px; }
.legal :deep(ul) { margin: 0 0 10px 20px; list-style: disc; }
.legal :deep(a) { color: var(--accent-ink); text-decoration: underline; }
</style>
