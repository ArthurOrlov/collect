export interface Collection {
  id: string
  title: string
  description: string
  image_url: string | null
  created_at: string
  user_id: string
  is_public: boolean
  tags: string[]
}

export const useCollections = () => {
  const supabase = useSupabaseClient() as any
  const user = useSupabaseUser()
  const collections = ref<Collection[]>([])
  const recommended = ref<Collection[]>([])

  const getUserId = (): string | null => (user.value as any)?.sub ?? (user.value as any)?.id ?? null

  const fetchCollections = async () => {
    const userId = getUserId()
    if (!userId) {
      collections.value = []
      return
    }

    const { data, error } = await supabase
      .from('collections')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Ошибка загрузки:', error.message)
      return
    }
    collections.value = data || []
  }

  const fetchRecommendedCollections = async (limit = 200) => {
    const userId = getUserId()

    let query = supabase
      .from('collections')
      .select('*')
      .eq('is_public', true)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (userId) query = query.neq('user_id', userId)

    const { data, error } = await query

    if (error) {
      console.error('Ошибка загрузки рекомендуемых коллекций:', error.message)
      return
    }
    recommended.value = data || []
  }

  const fetchPublicCollectionsByUser = async (userId: string): Promise<Collection[]> => {
    const { data, error } = await supabase
      .from('collections')
      .select('*')
      .eq('user_id', userId)
      .eq('is_public', true)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Ошибка загрузки публичных коллекций:', error.message)
      return []
    }
    return data || []
  }

  const fetchCollectionById = async (id: string): Promise<Collection | null> => {
    const { data, error } = await supabase
      .from('collections')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      console.error('Ошибка загрузки коллекции:', error.message)
      return null
    }
    return data
  }

  const fetchSimilarPublicCollections = async (tags: string[], currentId: string): Promise<Collection[]> => {
    if (!tags || tags.length === 0) return []
    
    const { data, error } = await supabase
      .from('collections')
      .select('*')
      .eq('is_public', true)
      .neq('id', currentId)
      .overlaps('tags', tags)
      .limit(4)

    if (error) {
      console.error('Ошибка поиска похожих коллекций:', error.message)
      return []
    }
    return data || []
  }

  const uploadImage = async (file: File): Promise<string | null> => {
    try {
      const supabase = useSupabaseClient()
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session) throw new Error('Нет активной сессии')

      const formData = new FormData()
      formData.append('file', file)

      const response = await $fetch<{ publicUrl: string }>('/api/upload', {
        method: 'POST',
        body: formData,
        headers: {
          Authorization: `Bearer ${session.access_token}`
        }
      })
      return response.publicUrl
    } catch (err: any) {
      console.error('Ошибка загрузки фото:', err.data?.statusMessage || err.message)
      return null
    }
  }

  let isSubmitting = false

  const addCollection = async (data: { 
    title: string; 
    description: string; 
    imageFile: File | null; 
    isPublic: boolean; 
    tags: string[] 
  }) => {
    if (isSubmitting) return null
    isSubmitting = true

    try {
      let imageUrl = null

      if (data.imageFile) {
        imageUrl = await uploadImage(data.imageFile)
        if (!imageUrl) return null
      }

      const userId = getUserId()
      if (!userId) {
        console.error('Ошибка вставки: пользователь не авторизован')
        return null
      }

      const { data: inserted, error } = await supabase
        .from('collections')
        .insert([
          {
            user_id: userId,
            title: data.title,
            description: data.description,
            image_url: imageUrl,
            is_public: data.isPublic,
            tags: data.tags
          },
        ] as any)
        .select()
        .single()

      if (error) {
        console.error('Ошибка вставки:', error.message)
        return null
      }

      await fetchCollections()
      return inserted
    } finally {
      isSubmitting = false
    }
  }

  const updateCollection = async (id: string, data: {
    title: string
    description: string
    imageFile: File | null
    removeImage: boolean
    currentImageUrl: string | null
    isPublic: boolean
    tags: string[]
  }) => {
    let imageUrl = data.removeImage ? null : data.currentImageUrl

    if (data.imageFile) {
      const uploaded = await uploadImage(data.imageFile)
      if (!uploaded) return null
      imageUrl = uploaded
    }

    const { data: updated, error } = await supabase
      .from('collections')
      .update({
        title: data.title,
        description: data.description,
        image_url: imageUrl,
        is_public: data.isPublic,
        tags: data.tags
      } as any)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Ошибка обновления коллекции:', error.message)
      return null
    }

    await fetchCollections()
    return updated as Collection
  }

  const deleteCollection = async (id: string) => {
    const { error: itemsError } = await supabase
      .from('items')
      .delete()
      .eq('collection_id', id)

    if (itemsError) {
      console.error('Ошибка удаления предметов коллекции:', itemsError.message)
      return false
    }

    const { error } = await supabase
      .from('collections')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Ошибка удаления коллекции:', error.message)
      return false
    }

    collections.value = collections.value.filter(c => c.id !== id)
    return true
  }

  return {
    deleteCollection,
    collections,
    recommended,
    fetchCollections,
    fetchRecommendedCollections,
    fetchPublicCollectionsByUser,
    fetchCollectionById,
    fetchSimilarPublicCollections,
    addCollection,
    updateCollection,
  }
}