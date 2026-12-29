export default defineNuxtRouteMiddleware((to, from) => {
  if (import.meta.client && !useNuxtApp().isHydrating && isMessagePage(to.path) !== isMessagePage(from.path)) {
    return navigateTo(to.fullPath, { external: true })
  }
  const user = useLayeroUser()
  if ((to.name === 'my' || to.name === 'favorites' || to.name === 'messages') && !user.value)
    return navigateTo({ path: '/login', query: { next: to.fullPath } })
})
