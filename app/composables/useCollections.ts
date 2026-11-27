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

  const fetchCollections = async () => {
    const { data, error } = await supabase
      .from('collections')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Ошибка загрузки:', error.message)
      return
    }
    collections.value = data || []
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
      const formData = new FormData()
      formData.append('file', file)

      const response = await $fetch<{ publicUrl: string }>('/api/upload', {
        method: 'POST',
        body: formData,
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

      const { data: inserted, error } = await supabase
        .from('collections')
        .insert([
          {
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

  return {
    collections,
    fetchCollections,
    fetchCollectionById,
    fetchSimilarPublicCollections,
    addCollection,
  }
}