<template>
  <header class="header">
    <div class="header-inner">
      <NuxtLink to="/" class="logo" aria-label="lil collect — на главную" @click="open('top')">
        <AppLogo :size="42" />
      </NuxtLink>

      <nav class="nav" aria-label="Основная навигация">
        <a href="/" class="nav-link" @click.prevent="open('features')">Возможности</a>
        <a href="/" class="nav-link" @click.prevent="open('assistant')">ИИ-помощник</a>
        <a href="/" class="nav-link" @click.prevent="open('share')">Делиться</a>
        <a href="/" class="nav-link" @click.prevent="open('examples')">Примеры</a>
        <NuxtLink to="/search" class="nav-link" active-class="active">Поиск</NuxtLink>
        <NuxtLink to="/news" class="nav-link" active-class="active">Новости</NuxtLink>
      </nav>

      <div class="header-actions">
        <template v-if="user">
          <ChatLink :key="user.id" />
          <NuxtLink to="/my" class="btn btn-primary btn-sm">Мои коллекции</NuxtLink>
          <button type="button" class="btn btn-ghost btn-sm" @click="logout">Выйти</button>
        </template>
        <template v-else>
          <NuxtLink to="/login" class="btn btn-ghost btn-sm">Войти</NuxtLink>
          <NuxtLink to="/login?mode=register" class="btn btn-primary btn-sm">Регистрация</NuxtLink>
        </template>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
const user = useLayeroUser()
const auth = useLayeroAuth()
const { open } = useLandingNav()

const logout = async () => {
  await auth('logout')
  navigateTo('/')
}
</script>
