export default defineEventHandler(event => {
  const { siteUrl } = useRuntimeConfig(event).public
  setHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  // Keep HTML routes crawlable so robots can read noindex.
  return [
    'User-agent: *',
    'Disallow: /api/',
    'Disallow: /auth/',
    'Sitemap: ' + new URL('/sitemap.xml', siteUrl).href,
    ''
  ].join('\n')
})
