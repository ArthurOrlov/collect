export default defineCachedEventHandler(async event => {
  const { siteUrl } = useRuntimeConfig(event).public
  // Always use anonymous access, even if a signed-in visitor warms the cache.
  const api = layeroApi(event)
  async function list(table: string, query: Record<string, string>) {
    const records: { id: string; user_id?: string }[] = []
    while (true) {
      const batch = await api<typeof records>('rest/v1/' + table, {
        query: { ...query, order: 'id.asc', limit: 500, offset: records.length }
      })
      if (!batch.length) return records
      records.push(...batch)
    }
  }

  const [collections, news] = await Promise.all([
    list('collections', { select: 'id,user_id', is_public: 'eq.true' }),
    list('news', { select: 'id', published: 'eq.true', created_at: 'lte.now' })
  ])
  const paths = new Set(['/', '/search', '/news', '/terms', '/privacy'])
  for (const { id, user_id } of collections) {
    paths.add('/collections/' + encodeURIComponent(id))
    if (user_id) paths.add('/u/' + encodeURIComponent(user_id))
  }
  for (const { id } of news) paths.add('/news/' + encodeURIComponent(id))

  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...Array.from(paths, path => '<url><loc>' + new URL(path, siteUrl).href + '</loc></url>'),
    '</urlset>'
  ].join('\n')
}, { maxAge: 300, swr: false })
