export const useLandingNav = () => {
  const target = useState<string | null>('landing_target', () => null)
  const route = useRoute()

  const open = async (name: string) => {
    target.value = name
    if (route.path !== '/') {
      await navigateTo('/')
    }
  }

  return { target, open }
}
