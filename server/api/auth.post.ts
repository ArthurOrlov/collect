export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'no-store')
  if (getHeader(event, 'x-lil-collect') !== '1') throw createError({ statusCode: 403 })
  const { action, email, password, access_token, refresh_token, expires_in } = await readBody(event)
  const api = layeroApi(event)
  try {
    if (action === 'logout') {
      const token = getCookie(event, 'lc_access')
      clearLayeroSession(event)
      if (token) await layeroApi(event, token)('auth/v1/logout', { method: 'POST' }).catch(() => {})
      return null
    }
    if (action === 'password') {
      const token = await layeroToken(event)
      if (!token) throw createError({ statusCode: 401 })
      await layeroApi(event, token)('auth/v1/user', { method: 'PUT', body: { password } })
      return null
    }
    const origin = getRequestURL(event, { xForwardedProto: true }).origin
    if (action === 'recover') {
      await api('auth/v1/recover', {
        method: 'POST',
        body: { email },
        query: { redirect_to: origin + '/reset-password' }
      })
      return null
    }
    if (!['callback', 'register', 'login'].includes(action)) throw createError({ statusCode: 400 })
    const session =
      action === 'callback'
        ? { access_token, refresh_token, expires_in: Number(expires_in) || 3600 }
        : await api<any>(action === 'login' ? 'auth/v1/token?grant_type=password' : 'auth/v1/signup', {
            method: 'POST',
            body: { email, password },
            query: action === 'register' ? { redirect_to: origin + '/login' } : undefined
          })
    if (!session?.access_token && action === 'register') return null
    if (!session?.access_token || !session.refresh_token) throw createError({ statusCode: 401 })
    const user = await layeroUser(event, session.access_token)
    if (!user) throw createError({ statusCode: 401 })
    saveSession(event, session)
    return user
  } catch (e: any) {
    throw createError({
      statusCode: e.status || e.statusCode || 502,
      message: e.data?.message || 'Ошибка авторизации Layero'
    })
  }
})
