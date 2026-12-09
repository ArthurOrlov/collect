<template>
  <div v-if="visible" class="cookie-bar" role="dialog" aria-live="polite" aria-label="Использование cookie">
    <p class="cookie-text">
      Мы используем cookie для входа в аккаунт и работы сервиса. Продолжая, вы соглашаетесь с этим.
      <NuxtLink to="/privacy">Подробнее</NuxtLink>
    </p>
    <button type="button" class="btn btn-primary cookie-btn" @click="accept">ОК</button>
  </div>
</template>

<script setup lang="ts">
const STORAGE_KEY = 'cookie-consent'
const visible = ref(false)

onMounted(() => {
  visible.value = localStorage.getItem(STORAGE_KEY) !== '1'
})

const accept = () => {
  localStorage.setItem(STORAGE_KEY, '1')
  visible.value = false
}
</script>

<style scoped>
.cookie-bar {
  position: fixed;
  left: 50%;
  bottom: 16px;
  z-index: 300;
  display: flex;
  align-items: center;
  gap: 16px;
  width: max-content;
  max-width: calc(100vw - 32px);
  padding: 10px 10px 10px 20px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--pill);
  box-shadow: var(--shadow-md);
  transform: translateX(-50%);
}
.cookie-text {
  margin: 0;
  font-size: 13px;
  line-height: 1.4;
  color: var(--text-2);
}
.cookie-text a { color: var(--accent-ink); text-decoration: underline; }
.cookie-btn { flex-shrink: 0; padding: 8px 22px; }

@media (max-width: 600px) {
  .cookie-bar { border-radius: var(--radius-lg); gap: 12px; padding: 10px 10px 10px 16px; }
  .cookie-text { font-size: 12px; }
}
</style>
