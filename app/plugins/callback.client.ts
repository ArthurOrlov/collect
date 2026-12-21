export default defineNuxtPlugin((app) => {
  const hash = new URLSearchParams(location.hash.slice(1))
  const access_token = hash.get('access_token')
  const refresh_token = hash.get('refresh_token')
  if (!access_token || !refresh_token) return
  history.replaceState(history.state, '', location.pathname + location.search)
  const auth = useLayeroAuth()
  app.hook('app:mounted', async () => {
    try {
      await auth('callback', { access_token, refresh_token, expires_in: hash.get('expires_in') || '3600' })
      if (hash.get('type') === 'recovery') await navigateTo('/reset-password')
    } catch {
      await navigateTo('/login?expired=1')
    }
  })
})
