export const useUserProfile = () => {
  const supabase = useSupabaseClient()
  const user = useSupabaseUser()

  const profile = useState<{ role: string } | null>('user_profile', () => null)
  const loadedFor = useState<string | null>('user_profile_for', () => null)
  const loading = useState('user_profile_loading', () => false)

  const userId = computed<string | null>(() => (user.value as any)?.sub ?? (user.value as any)?.id ?? null)

  let inflight: Promise<void> | null = null

  const fetchProfile = (force = false): Promise<void> => {
    const id = userId.value
    if (!id) return Promise.resolve()
    if (!force && loadedFor.value === id) return Promise.resolve()
    if (inflight) return inflight

    loading.value = true
    inflight = (async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', id)
        .maybeSingle()

      if (error) {
        console.error('Ошибка загрузки профиля:', error)
      } else {
        profile.value = data
        loadedFor.value = id
      }
    })().finally(() => {
      loading.value = false
      inflight = null
    })

    return inflight
  }

  watch(userId, (id) => {
    if (id) {
      fetchProfile()
    } else {
      profile.value = null
      loadedFor.value = null
    }
  }, { immediate: true })

  const isPremium = computed(() => profile.value?.role === 'premium')

  return {
    profile,
    isPremium,
    fetchProfile,
    loading
  }
}
