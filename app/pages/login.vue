<template>
  <div class="auth-wrap">
    <div class="auth">
      <NuxtLink to="/" class="auth-logo" aria-label="lil collect — на главную">
        <AppLogo :size="40" />
      </NuxtLink>

      <h1>{{ isLogin ? 'С возвращением' : 'Создать аккаунт' }}</h1>
      <p class="subtitle">
        {{ isLogin ? 'Войдите, чтобы управлять своими коллекциями' : 'Заведите аккаунт, чтобы вести коллекции' }}
      </p>

      <form @submit.prevent="handleSubmit">
        <label class="field">
          <span class="field-label">Email</span>
          <input v-model="email" type="email" required placeholder="you@example.com" />
        </label>

        <label class="field">
          <span class="field-label">Пароль</span>
          <input v-model="password" type="password" required placeholder="••••••••" />
        </label>

        <p v-if="errorMsg" class="form-error">{{ errorMsg }}</p>

        <button type="submit" class="btn btn-primary btn-block" :disabled="loading">
          {{ loading ? 'Загрузка...' : (isLogin ? 'Войти' : 'Зарегистрироваться') }}
        </button>
      </form>

      <p class="toggle-mode">
        {{ isLogin ? 'Нет аккаунта?' : 'Уже есть аккаунт?' }}
        <a href="#" @click.prevent="isLogin = !isLogin">
          {{ isLogin ? 'Создать' : 'Войти' }}
        </a>
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
const supabase = useSupabaseClient()
const user = useSupabaseUser()
const route = useRoute()

useHead({ title: 'Вход — lil collect' })

const redirectTo = computed(() => {
  const next = route.query.next
  return typeof next === 'string' && next.startsWith('/') && !next.startsWith('//') ? next : '/my'
})

watchEffect(() => {
  if (user.value) {
    navigateTo(redirectTo.value)
  }
})

const isLogin = ref(route.query.mode !== 'register')
const email = ref('')
const password = ref('')
const loading = ref(false)
const errorMsg = ref('')

const handleSubmit = async () => {
  loading.value = true
  errorMsg.value = ''

  try {
    if (isLogin.value) {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.value,
        password: password.value,
      })
      if (error) throw error
    } else {
      const { error } = await supabase.auth.signUp({
        email: email.value,
        password: password.value,
      })
      if (error) throw error
    }
  } catch (error: any) {
    errorMsg.value = error.message || 'Произошла ошибка'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.auth-wrap {
  min-height: calc(100vh - 66px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48px 20px;
  background: var(--bg);
}
.auth {
  width: 100%;
  max-width: 420px;
  padding: 40px 36px 34px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-xl);
}
.auth-logo {
  display: inline-flex;
  margin-bottom: 28px;
  text-decoration: none;
}
h1 { font-size: 28px; margin-bottom: 6px; }
.subtitle {
  margin-bottom: 28px;
  font-size: 14px;
  color: var(--text-2);
}
.toggle-mode {
  margin-top: 22px;
  text-align: center;
  font-size: 14px;
  color: var(--text-2);
}
.toggle-mode a {
  color: var(--accent);
  font-weight: 500;
  text-decoration: none;
}
.toggle-mode a:hover { text-decoration: underline; }
</style>
