interface PageMeta {
  title: string
  description: string
  image?: string | null
  published?: string
  person?: string
  path?: string
  noindex?: boolean
  type?: 'WebSite' | 'CollectionPage' | 'ProfilePage' | 'NewsArticle'
}

export function usePageSeo(meta: () => PageMeta) {
  const route = useRoute()
  const origin = new URL(useRuntimeConfig().public.siteUrl).origin
  const page = computed(meta)
  const canonical = computed(() => {
    const path = page.value.path || route.path.replace(/\/+$/, '') || '/'
    const url = new URL(origin)
    url.pathname = path.replace(/^(\/(?:news|collections|u)\/)[a-f0-9-]{36}$/i, value => value.toLowerCase())
    if (path === '/news') {
      const { year, page } = route.query
      if (typeof year === 'string' && /^[1-9]\d{3}$/.test(year)) url.searchParams.set('year', year)
      if (typeof page === 'string' && /^[1-9]\d{0,7}$/.test(page) && Number(page) > 1)
        url.searchParams.set('page', page)
    }
    return url.href
  })
  const description = computed(() => {
    const text = page.value.description.replace(/\s+/g, ' ').trim()
    return text.length > 165 ? Array.from(text).slice(0, 162).join('').trimEnd() + '…' : text
  })
  const image = computed(() => {
    const src = page.value.image
    return src && /^https?:\/\//i.test(src) ? src : origin + '/og-default.png'
  })
  useSeoMeta({
    title: () => page.value.title,
    description: () => description.value,
    robots: () => page.value.noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large',
    ogTitle: () => page.value.title,
    ogDescription: () => description.value,
    ogUrl: () => canonical.value,
    ogType: () => page.value.published ? 'article' : 'website',
    ogSiteName: 'lil collect',
    ogLocale: 'ru_RU',
    ogImage: () => image.value,
    ogImageAlt: () => page.value.image ? page.value.title : 'lil collect',
    articlePublishedTime: () => page.value.published,
    twitterCard: 'summary_large_image',
    twitterTitle: () => page.value.title,
    twitterDescription: () => description.value,
    twitterImage: () => image.value
  })
  useHead(() => {
    const { type, title, person, published, noindex } = page.value
    if (noindex) return {}
    const schema = {
      '@context': 'https://schema.org',
      '@type': type || 'WebPage',
      name: type === 'WebSite' ? 'lil collect' : title,
      url: canonical.value,
      inLanguage: 'ru',
      description: description.value,
      image: image.value,
      mainEntity: person ? { '@type': 'Person', name: person } : undefined,
      ...(published && {
        headline: title.replace(/ — lil collect$/, ''),
        datePublished: published,
        publisher: { '@type': 'Organization', name: 'lil collect', url: origin }
      })
    }
    return {
      link: [{ rel: 'canonical', href: canonical.value }],
      script: [{ key: 'page-schema', type: 'application/ld+json', textContent: JSON.stringify(schema).replace(/</g, '\\u003c') }]
    }
  })
}
