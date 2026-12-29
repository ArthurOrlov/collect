export default defineEventHandler(async (event) => {
  const path = getRouterParam(event, 'path') || ''
  const upload = /^storage\/v1\/object\/collection-images\/[\da-f-]{36}(?:\.full)?\.[a-z0-9]+$/.test(path)
  const publicRpc = ['rest/v1/rpc/collector_summary', 'rest/v1/rpc/get_public_profile', 'rest/v1/rpc/get_collection_likes'].includes(path)
  const rpc = publicRpc || [
    'rest/v1/rpc/set_collector_follow',
    'rest/v1/rpc/my_subscriptions',
    'rest/v1/rpc/can_view_users',
    'rest/v1/rpc/admin_list_users',
    'rest/v1/rpc/get_collection_advice',
    'rest/v1/rpc/can_edit_news',
    'rest/v1/rpc/save_news',
    'rest/v1/rpc/set_collection_like',
    'rest/v1/rpc/get_collection_favorites',
    'rest/v1/rpc/set_collection_favorite'
  ].includes(path)
  const table = /^rest\/v1\/(collections|items|news|profiles)$/.test(path)
  const method = event.method
  if (!(upload || rpc || table)) throw createError({ statusCode: 404 })
  if (!(table ? ['GET', 'POST', 'PATCH', 'DELETE'] : ['POST']).includes(method))
    throw createError({ statusCode: 405 })
  if (method !== 'GET' && getHeader(event, 'x-lil-collect') !== '1') throw createError({ statusCode: 403 })
  setResponseHeader(event, 'Cache-Control', 'private, no-store')
  const token = await layeroToken(event)
  if (!token && method !== 'GET' && !publicRpc)
    throw createError({ statusCode: 401 })
  const headers = new Headers()
  if (upload) headers.set('Content-Type', getHeader(event, 'content-type') || 'application/octet-stream')
  const prefer = getHeader(event, 'prefer')
  if (prefer === 'count=exact' || prefer === 'return=representation') headers.set('Prefer', prefer)
  const response = await layeroApi(event, token).raw(path, {
    method,
    timeout: upload ? 55000 : 15000,
    headers,
    query: getQuery(event),
    body:
      method === 'POST' || method === 'PATCH'
        ? upload
          ? await readRawBody(event, false)
          : await readBody(event)
        : undefined,
    ignoreResponseError: true
  })
  const range = response.headers.get('content-range')
  if (range) setResponseHeader(event, 'Content-Range', range)
  setResponseStatus(event, response.status)
  return response._data
})
