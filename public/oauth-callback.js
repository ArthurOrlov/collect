async function finishLogin() {
  const query = new URLSearchParams(location.search)
  const hash = new URLSearchParams(location.hash.slice(1))
  history.replaceState(null, '', location.pathname)
  const pending = JSON.parse(sessionStorage.getItem('lc_oauth') || 'null')
  if (!pending || pending.flow !== query.get('flow') || Date.now() - pending.time > 900000) {
    return location.replace('/login?oauth=expired')
  }
  sessionStorage.removeItem('lc_oauth')
  const destination = new URL(pending.next, location.origin)
  if (destination.origin !== location.origin) return location.replace('/login?oauth=failed')
  const error = query.get('error_code') || hash.get('error_code') || query.get('error') || hash.get('error')
  const access_token = hash.get('access_token')
  const refresh_token = hash.get('refresh_token')
  if (error || !access_token || !refresh_token) {
    const reason = error === 'access_denied' ? 'cancelled' : 'failed'
    return location.replace('/login?oauth=' + reason + '&next=' + encodeURIComponent(pending.next))
  }
  const response = await fetch('/api/auth', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-lil-collect': '1' },
    body: JSON.stringify({ action: 'callback', access_token, refresh_token, expires_in: hash.get('expires_in') })
  })
  if (!response.ok || !(await response.json())?.id) return location.replace('/login?oauth=failed')
  location.replace(destination.href)
}

finishLogin().catch(() => location.replace('/login?oauth=failed'))
