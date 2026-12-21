export default defineEventHandler(async event => {
  if (event.method !== 'GET' || event.path.startsWith('/api/') || event.path.startsWith('/_')) return
  if (!getCookie(event, 'lc_access') && !getCookie(event, 'lc_refresh')) return
  setResponseHeader(event, 'Cache-Control', 'private, no-store')
  event.context.layeroUser = await layeroUser(event, await layeroToken(event))
})
