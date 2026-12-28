export interface Item {
  id: string
  collection_id: string
  title: string
  description: string
  image_url: string | null
  created_at: string
}

export const useItems = () => {
  const db = useLayeroData()
  const items = ref<Item[]>([])

  const fetchItems = async (collectionId: string, strict = false) => {
    const { data, error } = await db<Item[]>('items', {
      query: { collection_id: 'eq.' + collectionId, order: 'created_at.desc' }
    })

    if (error) {
      if (strict) throw error
      console.error('Ошибка загрузки предметов:', error.message)
      return
    }
    items.value = data || []
  }

  const { uploadImage } = useImageUpload()

  const addItem = async (
    collectionId: string,
    data: { title: string; description: string; imageFile: File | null }
  ) => {
    let imageUrl = null

    if (data.imageFile) {
      imageUrl = await uploadImage(data.imageFile)
      if (!imageUrl) return null
    }

    const { data: inserted, error } = await db<Item>('items', {
      method: 'POST',
      body: [
        {
          collection_id: collectionId,
          title: data.title,
          description: data.description,
          image_url: imageUrl
        }
      ],
      single: true
    })

    if (error) {
      console.error('Ошибка вставки предмета:', error.message)
      return null
    }

    await fetchItems(collectionId)
    return inserted
  }

  const updateItem = async (
    id: string,
    collectionId: string,
    data: {
      title: string
      description: string
      imageFile: File | null
      currentImageUrl: string | null
      removeImage?: boolean
    }
  ) => {
    let imageUrl = data.currentImageUrl

    if (data.removeImage) {
      imageUrl = null
    } else if (data.imageFile) {
      const newImageUrl = await uploadImage(data.imageFile)
      if (!newImageUrl) return null
      imageUrl = newImageUrl
    }

    const { error } = await db<Item>('items', {
      method: 'PATCH',
      body: {
        title: data.title,
        description: data.description,
        image_url: imageUrl
      },
      query: { id: 'eq.' + id }
    })

    if (error) {
      console.error('Ошибка обновления предмета:', error.message)
      return null
    }

    await fetchItems(collectionId)
    return true
  }

  const deleteItem = async (id: string, collectionId: string) => {
    const { error } = await db<Item>('items', { method: 'DELETE', query: { id: 'eq.' + id } })

    if (error) {
      console.error('Ошибка удаления предмета:', error.message)
      return false
    }

    await fetchItems(collectionId)
    return true
  }

  return {
    items,
    fetchItems,
    addItem,
    updateItem,
    deleteItem
  }
}
