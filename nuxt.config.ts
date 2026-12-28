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
      ],
      script: [
        {
          innerHTML: `(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})(window, document,'script','https://mc.yandex.ru/metrika/tag.js?id=115098474', 'ym');ym(115098474, 'init', {ssr:true, clickmap:true, ecommerce:"dataLayer", referrer: document.referrer, url: location.href, accurateTrackBounce:true, trackLinks:true});`,
          type: 'text/javascript',
          tagPosition: 'head'
        }
      ],
      noscript: [
        {
          innerHTML: '<div><img src="https://mc.yandex.ru/watch/115098474" style="position:absolute; left:-9999px;" alt="" /></div>'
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
    '/my': { prerender: false },
    '/collections/**': { prerender: false },
    '/profile': { prerender: false },
    '/u/**': { prerender: false },
    '/news/**': { prerender: false }
  }
})
