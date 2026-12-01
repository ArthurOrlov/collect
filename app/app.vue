<template>
  <div class="app">
    <AppHeader />
    <main class="main">
      <NuxtPage />
    </main>
    <AppFooter v-if="route.path !== '/'" />
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
</script>
