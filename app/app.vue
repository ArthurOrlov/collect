<template>
  <div class="app">
    <AppHeader />
    <main class="main">
      <NuxtPage />
    </main>
    <AppFooter v-if="route.path !== '/'" />
    <CookieModal />
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
</script>
