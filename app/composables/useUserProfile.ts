import type { CollectorSettings } from './useCollector'

export interface ProfileDetails {
  avatar_file: string
  name: string
  phone: string
  telegram: string
  whatsapp: string
  max_url: string
  email: string
  website: string
  about: string
}

export type ProfileField = keyof ProfileDetails

export const PROFILE_FIELDS: ProfileField[] = ['avatar_file', 'name', 'phone', 'telegram', 'whatsapp', 'max_url', 'email', 'website', 'about']

export type PublicFlags = Record<ProfileField, boolean>

export const emptyProfileFlags = (): PublicFlags => ({
  avatar_file: false,
  name: false,
  phone: false,
  telegram: false,
  whatsapp: false,
  max_url: false,
  email: false,
  website: false,
  about: false
})

const normalizeFlags = (raw: string[] | null | undefined): PublicFlags => {
  const flags = emptyProfileFlags()
  for (const key of raw ?? []) {
    if (key in flags) flags[key as ProfileField] = true
  }
  return flags
}

const flagsToList = (flags: PublicFlags): string[] => PROFILE_FIELDS.filter((k) => flags[k])

export const fetchPublicProfile = async (
  db: ReturnType<typeof useLayeroData>,
  id: string
): Promise<ProfileDetails | null> => {
  const { data, error } = await db<ProfileDetails>('rpc/get_public_profile', {
    method: 'POST',
    body: { uid: id },
    single: true
  })
  if (error) throw error
  return data ? normalizeDetails(data) : null
}

export const emptyProfileDetails = (): ProfileDetails => ({ avatar_file: '', name: '', phone: '', telegram: '', whatsapp: '', max_url: '', email: '', website: '', about: '' })

const normalizeDetails = (
  raw: Partial<Record<keyof ProfileDetails, string | null>> | null
): ProfileDetails => {
  const base = emptyProfileDetails()
  for (const key of Object.keys(base) as (keyof ProfileDetails)[]) {
    base[key] = (raw?.[key] ?? '').trim()
  }
  return base
}

export const useUserProfile = () => {
  const db = useLayeroData()
  const user = useLayeroUser()

  const profile = useState<{ role: string } | null>('user_profile', () => null)
  const loadedFor = useState<string | null>('user_profile_for', () => null)
  const loading = useState('user_profile_loading', () => false)

  const userId = computed<string | null>(() => user.value?.id ?? null)

  let inflight: Promise<void> | null = null

  const fetchProfile = (force = false): Promise<void> => {
    const id = userId.value
    if (!id) return Promise.resolve()
    if (!force && loadedFor.value === id) return Promise.resolve()
    if (inflight) return inflight

    loading.value = true
    inflight = (async () => {
      const { data, error } = await db<{ role: string }>('profiles', {
        single: true,
        query: { id: 'eq.' + id, select: 'role' }
      })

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

  watch(
    userId,
    (id) => {
      if (id) {
        fetchProfile()
      } else {
        profile.value = null
        loadedFor.value = null
      }
    },
    { immediate: true }
  )

  const isPremium = computed(() => profile.value?.role === 'premium')

  const details = ref(emptyProfileDetails())
  const settings = ref<CollectorSettings>({ username: null, cover_url: null, pinned_collection_id: null })
  const interests = ref<string[]>([])
  const localInterests = ref(false)
  const interestsKey = (id: string) => 'profile-interests:' + id
  const publicFlags = ref(emptyProfileFlags())
  const detailsLoaded = ref(false)

  const fetchDetails = async () => {
    const id = userId.value
    if (!id) return
    const { data, error } = await db<ProfileDetails & Partial<CollectorSettings> & { public_fields: string[], interests?: string[] }>('profiles', {
      single: true,
      query: { id: 'eq.' + id }
    })

    if (userId.value !== id) return
    if (error || !data) {
      console.error('Ошибка загрузки данных профиля:', error)
      return
    }
    details.value = normalizeDetails(data)
    settings.value = {
      username: data.username ?? null,
      cover_url: data.cover_url ?? null,
      pinned_collection_id: data.pinned_collection_id ?? null
    }
    publicFlags.value = normalizeFlags(data?.public_fields)
    localInterests.value = !Array.isArray(data.interests)
    interests.value = data.interests ?? []
    // Keep selections made before the profile_interests migration until the next save.
    if (!interests.value.length) {
      try {
        const saved = JSON.parse(localStorage.getItem(interestsKey(id)) ?? '[]')
        if (Array.isArray(saved) && saved.every(tag => typeof tag === 'string')) {
          interests.value = saved.slice(0, MAX_TAGS)
        }
      } catch {
        // Storage can be disabled by the browser.
      }
    }
    detailsLoaded.value = true
  }

  const saveDetails = async (value: ProfileDetails, flags: PublicFlags, tags: string[], next: CollectorSettings) => {
    const id = userId.value
    if (!id) throw new Error('Login required')
    const clean = normalizeDetails(value)
    const { data, error } = await db<ProfileDetails>('profiles', {
      method: 'PATCH',
      single: true,
      body: {
        ...(next.username !== settings.value.username && { username: next.username }),
        ...(next.cover_url !== settings.value.cover_url && { cover_url: next.cover_url }),
        ...(next.pinned_collection_id !== settings.value.pinned_collection_id && { pinned_collection_id: next.pinned_collection_id }),
        ...clean, avatar_file: clean.avatar_file || null, public_fields: flagsToList(flags),
        ...(!localInterests.value && { interests: tags })
      },
      query: { id: 'eq.' + id }
    })

    if (error) {
      console.error('Ошибка сохранения профиля:', error)
      throw error
    }
    if (!data) throw new Error('Профиль не найден. Обновите страницу и повторите попытку.')
    if (userId.value !== id) return
    if (localInterests.value) {
      localStorage.setItem(interestsKey(id), JSON.stringify(tags))
    } else {
      try { localStorage.removeItem(interestsKey(id)) } catch {}
    }
    settings.value = { ...next }
    interests.value = tags
    details.value = clean
    publicFlags.value = { ...flags }
  }

  return {
    profile,
    isPremium,
    fetchProfile,
    loading,
    details,
    settings,
    interests,
    localInterests,
    publicFlags,
    detailsLoaded,
    fetchDetails,
    saveDetails
  }
}
