export default defineCachedEventHandler(async event => {
  const { external } = await layeroApi(event)<{ external: Record<string, boolean> }>('auth/v1/settings', {
    timeout: 3000
  })
  return { yandex: external.yandex === true, vkid: external.vkid === true }
}, { maxAge: 60 })
