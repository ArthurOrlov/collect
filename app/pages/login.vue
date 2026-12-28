<template>
  <div class="auth-wrap">
    <div class="auth">
      <NuxtLink to="/" class="auth-logo" aria-label="lil collect — на главную">
        <AppLogo :size="40" />
      </NuxtLink>

      <h1>{{ forgot ? 'Восстановление пароля' : isLogin ? 'С возвращением' : 'Создать аккаунт' }}</h1>
      <p class="subtitle">
        {{ forgot ? 'Укажите почту — мы отправим ссылку для создания нового пароля' : isLogin ? 'Войдите, чтобы управлять своими коллекциями' : 'Заведите аккаунт, чтобы вести коллекции' }}
      </p>

      <form @submit.prevent="handleSubmit">
        <label class="field">
          <span class="field-label">Email</span>
          <input v-model="email" type="email" required placeholder="you@example.com" />
        </label>

        <label v-if="!forgot" class="field">
          <span class="field-label">Пароль</span>
          <input v-model="password" type="password" required placeholder="••••••••" />
        </label>

        <p v-if="isLogin && !forgot" class="forgot-row">
          <a href="#" @click.prevent="openForgot">Забыли пароль?</a>
        </p>

        <label v-if="!isLogin && !forgot" class="checkbox consent">
          <input v-model="consent" type="checkbox" required />
          <span>
            Я принимаю <NuxtLink to="/terms" target="_blank">Пользовательское соглашение</NuxtLink>
            и даю согласие на обработку персональных данных в соответствии с
            <NuxtLink to="/privacy" target="_blank">Политикой конфиденциальности</NuxtLink>
          </span>
        </label>

        <p v-if="errorMsg" role="alert" class="form-error">{{ errorMsg }}</p>
        <p v-if="infoMsg" class="form-info">{{ infoMsg }}</p>

        <button type="submit" class="btn btn-primary btn-block" :disabled="loading">
          {{ loading ? 'Загрузка...' : forgot ? 'Отправить ссылку' : (isLogin ? 'Войти' : 'Зарегистрироваться') }}
        </button>
      </form>

      <div v-if="!forgot && (providers?.yandex || providers?.vkid)" class="providers">
        <span class="divider">или</span>
        <button v-if="providers.yandex" type="button" class="btn yandex" :disabled="loading" @click="startOAuth('yandex')">
          <span aria-hidden="true">Я</span>Войти через Яндекс ID
        </button>
        <button v-if="providers.vkid" type="button" class="btn vk" :disabled="loading" @click="startOAuth('vkid')">
          <span aria-hidden="true">VK</span>Войти через VK ID
        </button>
      </div>

      <p v-if="forgot" class="toggle-mode">
        <a href="#" @click.prevent="closeForgot">Вернуться ко входу</a>
      </p>
      <p v-else class="toggle-mode">
        {{ isLogin ? 'Нет аккаунта?' : 'Уже есть аккаунт?' }}
        <a href="#" @click.prevent="isLogin = !isLogin">
          {{ isLogin ? 'Создать' : 'Войти' }}
        </a>
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
const auth = useLayeroAuth()
const user = useLayeroUser()
const route = useRoute()
const config = useRuntimeConfig()
const { data: providers } = await useFetch('/api/providers')

useSeoMeta({ title: 'Вход — lil collect', robots: 'noindex, nofollow' })

const redirectTo = computed(() => {
  const next = route.query.next
  return typeof next === 'string' && /^\/(?![\/\\])/.test(next) ? next : '/my'
})

watchEffect(() => {
  if (user.value) {
    navigateTo(redirectTo.value)
  }
})

const isLogin = ref(route.query.mode !== 'register')
const email = ref('')
const password = ref('')
const consent = ref(false)
const loading = ref(false)
const errorMsg = ref(route.query.expired ? 'Ссылка недействительна или устарела.'
  : route.query.oauth === 'cancelled' ? 'Вход отменён.'
  : route.query.oauth ? 'Не удалось завершить вход. Попробуйте ещё раз или войдите по почте.' : '')
const infoMsg = ref('')
const forgot = ref(false)

const startOAuth = (provider: 'yandex' | 'vkid') => {
  if (!isLogin.value && !consent.value) {
    errorMsg.value = 'Для регистрации необходимо принять соглашение'
    return
  }
  try {
    const flow = crypto.randomUUID()
    const callback = new URL('/auth/callback', location.origin)
    callback.searchParams.set('flow', flow)
    const url = new URL(config.public.layeroUrl.replace(/\/$/, '') + '/auth/v1/authorize')
    url.searchParams.set('provider', provider)
    url.searchParams.set('redirect_to', callback.href)
    sessionStorage.setItem('lc_oauth', JSON.stringify({ flow, next: redirectTo.value, time: Date.now() }))
    location.assign(url.href)
  } catch {
    errorMsg.value = 'Не удалось начать вход. Проверьте настройки браузера или войдите по почте.'
  }
}

const openForgot = () => {
  forgot.value = true
  errorMsg.value = ''
  infoMsg.value = ''
}

const closeForgot = () => {
  forgot.value = false
  errorMsg.value = ''
  infoMsg.value = ''
}

const sendReset = async () => {
  await auth('recover', { email: email.value })
  infoMsg.value = 'Если такая почта зарегистрирована, мы отправили на неё письмо со ссылкой для восстановления пароля.'
}

const handleSubmit = async () => {
  if (forgot.value) {
    loading.value = true
    errorMsg.value = ''
    infoMsg.value = ''
    try {
      await sendReset()
    } catch (error: any) {
      errorMsg.value = error.message || 'Не удалось отправить письмо'
    } finally {
      loading.value = false
    }
    return
  }
  if (!isLogin.value && !consent.value) {
    errorMsg.value = 'Для регистрации необходимо принять соглашение'
    return
  }
  loading.value = true
  errorMsg.value = ''

  try {
    const session = await auth(isLogin.value ? 'login' : 'register', { email: email.value, password: password.value })
    if (!session) infoMsg.value = 'Для подтверждения регистрации перейдите по ссылке из письма.'
  } catch (error: any) {
    errorMsg.value = error.message || 'Произошла ошибка'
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
.forgot-row { margin: -6px 0 16px; text-align: right; font-size: 13px; }
.forgot-row a { color: var(--accent-ink); text-decoration: none; }
.forgot-row a:hover { text-decoration: underline; }
.form-info { margin-bottom: 16px; font-size: 13px; line-height: 1.5; color: var(--accent-ink); }
.providers { display: grid; gap: 10px; }
.providers .btn { padding: 0 12px; color: white; font-weight: 600; letter-spacing: normal; }
.providers .btn span { font: bold 15px Arial, sans-serif; }
.providers .yandex { background: #171717; }
.providers .yandex span { background: #fc3f1d; border-radius: 50%; width: 22px; line-height: 22px; }
.providers .vk { background: #0675ee; }
.divider { display: flex; align-items: center; gap: 12px; margin: 8px 0 4px; color: var(--text-2); font-size: 13px; }
.divider::before, .divider::after { content: ''; flex: 1; height: 1px; background: var(--border, #ddd); }
.consent { align-items: flex-start; margin-bottom: 16px; font-size: 13px; line-height: 1.5; color: var(--text-2); }
.consent input { margin-top: 3px; }
.consent a { color: var(--accent-ink); text-decoration: underline; }
.toggle-mode {
  margin-top: 22px;
  text-align: center;
  font-size: 14px;
  color: var(--text-2);
}
.toggle-mode a {
  color: var(--accent-ink);
  text-decoration: none;
}
.toggle-mode a:hover { text-decoration: underline; }
</style>
