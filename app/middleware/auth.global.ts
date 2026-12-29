export default defineNuxtRouteMiddleware((to) => {
  const user = useLayeroUser()
  if ((to.name === 'my' || to.name === 'favorites' || to.name === 'subscriptions') && !user.value)
    return navigateTo({ path: '/login', query: { next: to.fullPath } })
})
