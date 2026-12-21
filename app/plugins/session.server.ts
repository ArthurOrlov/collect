export default defineNuxtPlugin(() => {
  useLayeroUser().value = useRequestEvent()?.context.layeroUser ?? null
})
