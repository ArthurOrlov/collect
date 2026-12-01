<template>
  <footer class="footer">
    <div class="footer-inner">
      <div>
        <AppLogo :size="30" />
        <p class="footer-about">
          Спокойное место для тех, кто собирает: марки, винил, конструкторы, фарфор и всё, что дорого сердцу.
        </p>
      </div>

      <nav class="footer-links" aria-label="Ссылки в подвале">
        <NuxtLink to="/" @click="open('top')">Главная</NuxtLink>
        <a href="/" @click.prevent="open('examples')">Примеры</a>
        <NuxtLink v-if="user" to="/my">Мои коллекции</NuxtLink>
        <NuxtLink v-else to="/login">Войти</NuxtLink>
      </nav>

      <p class="footer-copy">© {{ year }} lil collect</p>
    </div>
  </footer>
</template>

<script setup lang="ts">
const user = useSupabaseUser()
const { open } = useLandingNav()
const year = new Date().getFullYear()
</script>
