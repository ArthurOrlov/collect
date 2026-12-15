<template>
  <div class="auth-wrap">
    <div class="auth">
      <NuxtLink to="/" class="auth-logo" aria-label="lil collect — на главную">
        <AppLogo :size="40" />
      </NuxtLink>

      <h1>Новый пароль</h1>

      <template v-if="done">
        <p class="subtitle">Пароль изменён. Теперь вы можете пользоваться аккаунтом.</p>
        <NuxtLink to="/my" class="btn btn-primary btn-block">Перейти в кабинет</NuxtLink>
      </template>

      <template v-else-if="isRecovery || user">
        <p class="subtitle">Придумайте новый пароль для входа</p>
        <form @submit.prevent="handleSubmit">
          <label class="field">
            <span class="field-label">Новый пароль</span>
            <input v-model="password" type="password" required minlength="6" autocomplete="new-password" placeholder="••••••••" />
          </label>
          <label class="field">
            <span class="field-label">Повторите пароль</span>
            <input v-model="repeat" type="password" required minlength="6" autocomplete="new-password" placeholder="••••••••" />
          </label>

          <p v-if="errorMsg" class="form-error">{{ errorMsg }}</p>

          <button type="submit" class="btn btn-primary btn-block" :disabled="loading">
            {{ loading ? 'Сохранение...' : 'Сохранить пароль' }}
          </button>
        </form>
      </template>

      <template v-else>
        <p class="subtitle">
          {{ waiting ? 'Проверяем ссылку...' : 'Ссылка недействительна или устарела. Запросите восстановление пароля заново.' }}
        </p>
        <NuxtLink v-if="!waiting" to="/login" class="btn btn-primary btn-block">Ко входу</NuxtLink>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
const supabase = useSupabaseClient()
const user = useSupabaseUser()

useHead({ title: 'Новый пароль — lil collect' })

const password = ref('')
const repeat = ref('')
const loading = ref(false)
const done = ref(false)
const waiting = ref(true)
const errorMsg = ref('')
const isRecovery = ref(false)

let subscription: any = null

onMounted(() => {
  const { data } = supabase.auth.onAuthStateChange((event) => {
    if (event === 'PASSWORD_RECOVERY') {
      isRecovery.value = true
      waiting.value = false
    }
  })
  subscription = data.subscription

  supabase.auth.getSession().then(({ data: { session } }) => {
    if (session) {
      isRecovery.value = true
      waiting.value = false
    }
  })

  setTimeout(() => {
    if (!isRecovery.value && !user.value) {
      waiting.value = false
    }
  }, 3000)
})

onUnmounted(() => {
  if (subscription) subscription.unsubscribe()
})

const handleSubmit = async () => {
  if (password.value !== repeat.value) {
    errorMsg.value = 'Пароли не совпадают'
    return
  }
  loading.value = true
  errorMsg.value = ''
  try {
    const { error } = await supabase.auth.updateUser({ password: password.value })
    if (error) throw error
    done.value = true
  } catch (error: any) {
    errorMsg.value = error.message || 'Не удалось изменить пароль'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.auth-wrap {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: calc(var(--header-h) + 24px) 20px 48px;
  background: var(--bg);
}
.auth {
  width: 100%;
  max-width: 420px;
  padding: 40px 36px 34px;
  background: var(--surface);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-md);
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
</style>