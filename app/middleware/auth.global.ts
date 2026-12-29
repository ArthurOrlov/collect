export default defineNuxtRouteMiddleware((to) => {
  const user = useLayeroUser()
  if ((to.name === 'my' || to.name === 'favorites') && !user.value)
    return navigateTo({ path: '/login', query: { next: to.fullPath } })
})
