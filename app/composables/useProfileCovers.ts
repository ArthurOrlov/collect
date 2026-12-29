const themes = [
  ['mint', 'Мята'],
  ['blue', 'Океан'],
  ['lilac', 'Сирень'],
  ['peach', 'Персик'],
  ['rose', 'Пион'],
  ['sand', 'Янтарь'],
  ['lagoon', 'Лагуна'],
  ['dusk', 'Сумерки'],
  ['graphite', 'Графит'],
  ['orbit', 'Орбиты'],
  ['bauhaus', 'Баухаус'],
  ['flora', 'Сад'],
  ['prism', 'Призма'],
  ['terra', 'Терракота'],
  ['confetti', 'Конфетти'],
  ['ink', 'Тушь'],
  ['jelly', 'Карамель'],
  ['echo', 'Ритм']
] as const

export function useProfileCovers() {
  const { siteUrl } = useRuntimeConfig().public
  const covers = themes.map(([key, name], i) => {
    const src = '/profile-covers/' + key + '.webp'
    return { name, src, abstract: i >= 9, thumb: '/profile-covers/thumbs/' + key + '.webp', url: new URL(src, siteUrl).href }
  })
  const preset = (url?: string | null) => url ? covers.find(c => c.url === url) : covers[0]
  return { covers, preset }
}
