export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },
  modules: ['@nuxtjs/supabase'],
  css: ['~/assets/css/main.css'],
  app: {
    head: {
      htmlAttrs: { lang: 'ru' },
      title: 'lil collect — ваши коллекции на красивой полке',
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
    deepseekApiKey: process.env.DEEPSEEK_API_KEY,
    supabaseServiceKey: process.env.SUPABASE_SERVICE_KEY,
    supabaseUrl: process.env.SUPABASE_URL,
    public: {
      operatorName: 'владелец сервиса lil collect',
      operatorEmail: 'support@example.com'
    }
  },
  routeRules: {
    '/my': { prerender: false },
    '/collections/**': { prerender: false },
    '/profile': { prerender: false }
  },
  supabase: {
    redirectOptions: {
      login: '/login',
      callback: '/confirm',
      exclude: ['/', '/login', '/u/*', '/collections/*', '/news', '/news/*', '/search', '/privacy', '/terms', '/reset-password'],
    }
  }
})