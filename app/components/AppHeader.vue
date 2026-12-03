<template>
  <header class="header">
    <div class="header-inner">
      <NuxtLink to="/" class="logo" aria-label="lil collect — на главную" @click="open('top')">
        <AppLogo />
      </NuxtLink>

      <nav class="nav" aria-label="Основная навигация">
        <a href="/" class="nav-link" @click.prevent="open('features')">Возможности</a>
        <a href="/" class="nav-link" @click.prevent="open('assistant')">ИИ-помощник</a>
        <a href="/" class="nav-link" @click.prevent="open('share')">Делиться</a>
        <a href="/" class="nav-link" @click.prevent="open('examples')">Примеры</a>
        <NuxtLink to="/news" class="nav-link" active-class="active">Новости</NuxtLink>
        <NuxtLink v-if="user" to="/my" class="nav-link" active-class="active">Мои коллекции</NuxtLink>
      </nav>

      <div class="header-actions">
        <template v-if="user">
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
const user = useSupabaseUser()
const supabase = useSupabaseClient()
const { open } = useLandingNav()

const logout = async () => {
  await supabase.auth.signOut()
  navigateTo('/')
}
</script>
