const themes = [
  ['mint', 'Мята'],
  ['blue', 'Океан'],
  ['lilac', 'Сирень'],
  ['peach', 'Персик'],
  ['rose', 'Пион'],
  ['sand', 'Янтарь']
] as const

export function useProfileCovers() {
  const { siteUrl } = useRuntimeConfig().public
  const covers = themes.map(([key, name]) => {
    const src = '/profile-covers/' + key + '.webp'
    return { name, src, url: new URL(src, siteUrl).href }
  })
  const preset = (url?: string | null) => url ? covers.find(c => c.url === url) : covers[0]
  return { covers, preset }
}
