import type { H3Event } from 'h3'

interface Session {
  access_token: string
  refresh_token: string
  expires_in: number
  user?: { id: string }
}

export function layeroApi(event: H3Event, token?: string) {
  const { layeroUrl, layeroKey } = useRuntimeConfig(event).public
  if (!layeroUrl || !layeroKey) throw createError({ statusCode: 503, message: 'Не настроен Layero Data API' })
  return $fetch.create({
    baseURL: layeroUrl,
    headers: { apikey: layeroKey, ...(token && { Authorization: 'Bearer ' + token }) },
    retry: 0,
    timeout: 15000,
    redirect: 'error'
  })
}

export function saveSession(event: H3Event, session: Session) {
  const options = {
    httpOnly: true,
    secure: getRequestProtocol(event, { xForwardedProto: true }) === 'https',
    sameSite: 'lax' as const,
    path: '/'
  }
  setCookie(event, 'lc_access', session.access_token, {
    ...options,
    maxAge: Math.max(1, (session.expires_in || 3600) - 30)
  })
  setCookie(event, 'lc_refresh', session.refresh_token, { ...options, maxAge: 2592000 })
}

export function clearLayeroSession(event: H3Event) {
  for (const name of ['lc_access', 'lc_refresh']) deleteCookie(event, name, { path: '/' })
}

export async function layeroToken(event: H3Event) {
  const access = getCookie(event, 'lc_access')
  const refresh = getCookie(event, 'lc_refresh')
  if (access || !refresh) return access
  try {
    const session = await layeroApi(event)<Session>('auth/v1/token?grant_type=refresh_token', {
      method: 'POST',
      body: { refresh_token: refresh }
    })
    saveSession(event, session)
    return session.access_token
  } catch (e: any) {
    if (![400, 401, 403].includes(e.status)) throw e
    clearLayeroSession(event)
  }
}

export async function layeroUser(event: H3Event, token: string | undefined) {
  if (!token) return null
  try {
    const user = await layeroApi(event, token)<{ id: string }>('auth/v1/user')
    return user.id ? { id: user.id } : null
  } catch (e: any) {
    if (![401, 403].includes(e.status)) throw e
    return null
  }
}
