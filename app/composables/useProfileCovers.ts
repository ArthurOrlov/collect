const themes = {
  Волны: [
    ['mint', 'Мята'],
    ['blue', 'Океан'],
    ['lilac', 'Сирень'],
    ['peach', 'Персик'],
    ['rose', 'Пион'],
    ['sand', 'Янтарь'],
    ['lagoon', 'Лагуна'],
    ['dusk', 'Сумерки'],
    ['graphite', 'Графит']
  ],
  Абстракция: [
    ['orbit', 'Орбиты'],
    ['bauhaus', 'Баухаус'],
    ['flora', 'Сад'],
    ['prism', 'Призма'],
    ['terra', 'Терракота'],
    ['confetti', 'Конфетти'],
    ['ink', 'Тушь'],
    ['jelly', 'Карамель'],
    ['echo', 'Ритм']
  ],
  Космос: [
    ['saturn', 'Сатурн'],
    ['nebula', 'Туманность'],
    ['earth', 'Земля'],
    ['comet', 'Комета'],
    ['mars', 'Марс'],
    ['spiral', 'Галактика'],
    ['luna', 'Луна'],
    ['eclipse', 'Затмение'],
    ['voyager', 'Полёт']
  ],
  Природа: [
    ['pines', 'Тайга'],
    ['sakura', 'Сакура'],
    ['peaks', 'Вершины'],
    ['poppies', 'Маки'],
    ['falls', 'Водопад'],
    ['dunes', 'Барханы'],
    ['reef', 'Риф'],
    ['maple', 'Клён'],
    ['lavender', 'Лаванда']
  ]
} as const

export function useProfileCovers() {
  const { siteUrl } = useRuntimeConfig().public
  const categories = Object.keys(themes) as (keyof typeof themes)[]
  const covers = categories.flatMap(category => themes[category].map(([key, name]) => {
    const src = '/profile-covers/' + key + '.webp'
    return { name, src, category, thumb: '/profile-covers/thumbs/' + key + '.webp', url: new URL(src, siteUrl).href }
  }))
  const preset = (url?: string | null) => url ? covers.find(c => c.url === url) : covers[0]
  return { categories, covers, preset }
}
