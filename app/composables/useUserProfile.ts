export const useUserProfile = () => {
  const supabase = useSupabaseClient()
  const user = useSupabaseUser()
  const profile = ref<{ role: string } | null>(null)

  const fetchProfile = async () => {
    if (!user.value?.id) return
    
    const { data } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.value.id)
      .single()
      
    profile.value = data
  }

  watch(user, (newUser) => {
    if (newUser) {
      fetchProfile()
    } else {
      profile.value = null
    }
  }, { immediate: true })

  const isPremium = computed(() => profile.value?.role === 'premium')

  return {
    profile,
    isPremium,
    fetchProfile
  }
}