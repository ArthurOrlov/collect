import type { ProfileDetails } from '~/composables/useUserProfile'

export const contactMethods = [
  { key: 'phone', label: 'Телефон', icon: 'phone', type: 'tel', hint: '+7 (900) 000-00-00' },
  { key: 'telegram', label: 'Telegram', icon: 'telegram', type: 'text', hint: '@username' },
  { key: 'whatsapp', label: 'WhatsApp', icon: 'whatsapp', type: 'tel', hint: '+7 (900) 000-00-00' },
  { key: 'max_url', label: 'MAX', icon: 'max', type: 'url', hint: 'https://max.ru/u/…' },
  { key: 'email', label: 'Почта', icon: 'mail', type: 'email', hint: 'name@example.com' }
] as const

export type ContactKey = typeof contactMethods[number]['key']

export function contactHref(key: ContactKey, raw: string) {
  const value = raw.trim()
  if (key === 'telegram') return /^@[a-zA-Z][a-zA-Z0-9_]{3,31}$/.test(value) ? 'https://t.me/' + value.slice(1) : ''
  if (key === 'max_url') return /^https:\/\/max\.ru\/u\/[a-zA-Z0-9_-]+\/?$/.test(value) ? value : ''
  if (key === 'email') return /^[^\s@]+@[^\s@]+$/.test(value)
    ? 'mailto:' + encodeURIComponent(value).replace('%40', '@') : ''
  if (!/^\+?[\d ()-]+$/.test(value)) return ''
  let digits = value.replace(/\D/g, '')
  if (!value.startsWith('+')) {
    if (digits.length === 10) digits = '7' + digits
    else digits = digits.replace(/^8(?=\d{10}$)/, '7')
  }
  if (!/^[1-9]\d{9,14}$/.test(digits)) return ''
  return (key === 'phone' ? 'tel:+' : 'https://wa.me/') + digits
}

export function profileContacts(profile: ProfileDetails) {
  return contactMethods.flatMap(method => {
    const value = profile[method.key]
    const href = contactHref(method.key, value)
    if (!href) return []
    const text = method.key === 'whatsapp' || method.key === 'max_url' ? method.label : value
    return [{ ...method, text, href, target: href.startsWith('https://') ? '_blank' : undefined }]
  })
}
