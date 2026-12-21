// Отдельная страница без аналитики, пока в адресе есть данные сессии.
export default defineEventHandler(event => {
  setResponseHeaders(event, {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store',
    'Referrer-Policy': 'no-referrer',
    'Content-Security-Policy': "default-src 'none'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'"
  })
  return `<!doctype html><html lang="ru"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Вход — lil collect</title><p>Завершаем вход…</p>
    <script src="/oauth-callback.js"></script></html>`
})
