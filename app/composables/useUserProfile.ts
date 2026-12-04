export interface ProfileDetails {
  name: string
  phone: string
  email: string
  website: string
  about: string
}

const emptyDetails = (): ProfileDetails => ({ name: '', phone: '', email: '', website: '', about: '' })

const normalizeDetails = (raw: Partial<Record<keyof ProfileDetails, string | null>> | null): ProfileDetails => {
  const base = emptyDetails()
  for (const key of Object.keys(base) as (keyof ProfileDetails)[]) {
    base[key] = (raw?.[key] ?? '').trim()
  }
  return base
}

export const useUserProfile = () => {
  const supabase = useSupabaseClient() as any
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

  const details = useState<ProfileDetails>('user_profile_details', () => emptyDetails())
  const detailsLoaded = useState<boolean>('user_profile_details_loaded', () => false)

  const fetchDetails = async () => {
    const id = userId.value
    if (!id) return
    const { data, error } = await supabase
      .from('profiles')
      .select('name, phone, email, website, about')
      .eq('id', id)
      .maybeSingle()

    if (error) {
      console.error('Ошибка загрузки данных профиля:', error)
    } else {
      details.value = normalizeDetails(data)
    }
    detailsLoaded.value = true
  }

  const saveDetails = async (value: ProfileDetails) => {
    const id = userId.value
    if (!id) return
    const clean = normalizeDetails(value)
    const { error } = await supabase
      .from('profiles')
      .update(clean)
      .eq('id', id)

    if (error) {
      console.error('Ошибка сохранения профиля:', error)
      throw error
    }
    details.value = clean
  }

  return {
    profile,
    isPremium,
    fetchProfile,
    loading,
    details,
    detailsLoaded,
    fetchDetails,
    saveDetails
  }
}
