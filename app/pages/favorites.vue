<template>
  <div class="container page">
    <div class="page-header">
      <h1>Избранное</h1>
      <NuxtLink class="btn btn-secondary" to="/my">Мои коллекции</NuxtLink>
    </div>
    <div v-if="status === 'error'" class="empty" role="alert">
      Не удалось загрузить избранное.
      <button type="button" class="btn btn-secondary" @click="load(true)">Повторить</button>
    </div>
    <p v-else-if="status !== 'ready'" role="status">Загружаем избранное…</p>
    <div v-else-if="!favorites.length" class="empty">
      <p>Здесь появятся коллекции, которые вы сохраните закладкой.</p>
      <NuxtLink class="btn btn-primary" to="/search">Найти коллекции</NuxtLink>
    </div>
    <div v-else class="grid">
      <CollectionCard v-for="collection in favorites" :key="collection.id" :collection="collection" />
    </div>
  </div>
</template>

<script setup lang="ts">
useHead({ title: 'Избранное — lil collect', meta: [{ name: 'robots', content: 'noindex' }] })
const { favorites, status, load } = useFavorites()
onMounted(() => load(true))
</script>
