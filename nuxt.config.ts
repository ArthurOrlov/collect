export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },
  modules: [
    '@nuxt/image'
  ],
  css: ['~/assets/css/main.css'],
  app: {
    head: {
      htmlAttrs: { lang: 'ru' },
      title: 'lil collect — красивая жизнь коллекций',
      meta: [
        {
          name: 'description',
          content: 'lil collect — место, где коллекции живут красиво: выкладывайте свои, смотрите похожие, а ИИ-помощник подскажет, чего не хватает до полного комплекта.'
        },
        { name: 'theme-color', content: '#f5f8f3' }
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;600&display=swap'
        }
      ]
    }
  },
  runtimeConfig: {
    deepseekApiKey: '',
    serviceLayeroKey: '',
    public: {
      siteUrl: 'https://lil-collect.ru',
      layeroUrl: process.env.VITE_LAYERO_DATA_URL || process.env.NEXT_PUBLIC_LAYERO_DATA_URL || '',
      layeroKey: process.env.VITE_LAYERO_DATA_KEY || process.env.NEXT_PUBLIC_LAYERO_DATA_KEY || '',
      cloudinaryCloud: '',
      maxUploadKb: 500,
      cloudinaryPreset: '',
      operatorName: 'сервис lil collect',
      operatorEmail: 'support@lil-colect.com'
    }
  },
  routeRules: {
    '/api/**': { headers: { 'X-Robots-Tag': 'noindex' } },
    '/messages': { prerender: false, headers: { 'Cache-Control': 'private, no-store', 'Referrer-Policy': 'no-referrer' } },
    '/admin/reports': { prerender: false, headers: { 'Cache-Control': 'private, no-store', 'Referrer-Policy': 'no-referrer' } },
    '/my': { prerender: false },
    '/collections/**': { prerender: false },
    '/profile': { prerender: false },
    '/u/**': { prerender: false },
    '/news/**': { prerender: false }
  }
})
