<template>
  <div class="app">
    <AppHeader />
    <main class="main">
      <NuxtPage />
    </main>
    <AppFooter v-if="route.path !== '/'" />
    <CookieModal />
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
// The private inbox and report queue run in a separate document without analytics.
if (!isMessagePage(route.path)) {
  useHead({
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
  })
}
</script>
