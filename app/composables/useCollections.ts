export interface Collection {
  id: string
  title: string
  description: string
  image_url: string | null
  created_at: string
  user_id: string
  is_public: boolean
  item_order?: string[]
  tags: string[]
}

export const useCollections = () => {
  const db = useLayeroData()
  const user = useLayeroUser()
  const collections = ref<Collection[]>([])
  const recommended = ref<Collection[]>([])

  const getUserId = (): string | null => user.value?.id ?? null

  const fetchCollections = async () => {
    const userId = getUserId()
    if (!userId) {
      collections.value = []
      return
    }

    const { data, error } = await db<Collection[]>('collections', {
      query: { user_id: 'eq.' + userId, order: 'created_at.desc' }
    })

    if (error) {
      console.error('Ошибка загрузки:', error.message)
      return
    }
    collections.value = data || []
  }

  const fetchRecommendedCollections = async (limit: number | 'all' = 200, strict = false) => {
    const userId = getUserId()
    const pageSize = limit === 'all' ? 200 : limit
    const records: Collection[] = []
    while (true) {
      const { data, error } = await db<Collection[]>('collections', {
        query: {
          is_public: 'eq.true',
          user_id: userId ? 'neq.' + userId : undefined,
          order: 'created_at.desc,id.desc',
          limit: pageSize,
          offset: records.length
        }
      })

      if (error) {
        if (strict) throw error
        console.error('Ошибка загрузки рекомендуемых коллекций:', error.message)
        return
      }
      records.push(...(data ?? []))
      if (limit !== 'all' || !data || data.length < pageSize) break
    }
    recommended.value = records
  }

  const fetchPublicCollectionsByUser = async (userId: string): Promise<Collection[]> => {
    const { data, error } = await db<Collection[]>('collections', {
      query: { user_id: 'eq.' + userId, is_public: 'eq.true', order: 'created_at.desc' }
    })

    if (error) throw error
    return data || []
  }

  const fetchCollectionById = async (id: string): Promise<Collection | null> => {
    const { data, error } = await db<Collection>('collections', { single: true, query: { id: 'eq.' + id } })

    if (error) throw error
    return data
  }

  const fetchSimilarPublicCollections = async (tags: string[], currentId: string): Promise<Collection[]> => {
    if (!tags || tags.length === 0) return []

    const { data, error } = await db<Collection[]>('collections', {
      query: {
        is_public: 'eq.true',
        id: 'neq.' + currentId,
        tags: 'ov.{' + tags.map((tag) => JSON.stringify(tag)).join(',') + '}',
        limit: 4
      }
    })

    if (error) {
      console.error('Ошибка поиска похожих коллекций:', error.message)
      return []
    }
    return data || []
  }

  const { uploadImage } = useImageUpload()

  let isSubmitting = false

  const addCollection = async (data: {
    title: string
    description: string
    imageFile: File | null
    isPublic: boolean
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

      const { data: inserted, error } = await db<Collection>('collections', {
        method: 'POST',
        body: [
          {
            user_id: userId,
            title: data.title,
            description: data.description,
            image_url: imageUrl,
            is_public: data.isPublic,
            tags: data.tags
          }
        ],
        single: true
      })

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

  const updateCollection = async (
    id: string,
    data: {
      title: string
      description: string
      imageFile: File | null
      removeImage: boolean
      currentImageUrl: string | null
      isPublic: boolean
      tags: string[]
    }
  ) => {
    let imageUrl = data.removeImage ? null : data.currentImageUrl

    if (data.imageFile) {
      const uploaded = await uploadImage(data.imageFile)
      if (!uploaded) return null
      imageUrl = uploaded
    }

    const { data: updated, error } = await db<Collection>('collections', {
      method: 'PATCH',
      body: {
        title: data.title,
        description: data.description,
        image_url: imageUrl,
        is_public: data.isPublic,
        tags: data.tags
      },
      single: true,
      query: { id: 'eq.' + id }
    })

    if (error) {
      console.error('Ошибка обновления коллекции:', error.message)
      return null
    }

    await fetchCollections()
    return updated as Collection
  }

  const deleteCollection = async (id: string) => {
    const { error: itemsError } = await db<void>('items', {
      method: 'DELETE',
      query: { collection_id: 'eq.' + id }
    })

    if (itemsError) {
      console.error('Ошибка удаления предметов коллекции:', itemsError.message)
      return false
    }

    const { error } = await db<Collection>('collections', { method: 'DELETE', query: { id: 'eq.' + id } })

    if (error) {
      console.error('Ошибка удаления коллекции:', error.message)
      return false
    }

    collections.value = collections.value.filter((c) => c.id !== id)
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
    updateCollection
  }
}
