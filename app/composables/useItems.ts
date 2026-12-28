export interface Item {
  id: string
  collection_id: string
  title: string
  description: string
  image_url: string | null
  extra_images?: string[]
  labels?: string[]
  created_at: string
}

export type ItemInput = Pick<Item, 'title' | 'description' | 'image_url' | 'extra_images' | 'labels'>

export const useItems = () => {
  const db = useLayeroData()
  const items = ref<Item[]>([])

  const fetchItems = async (collectionId: string, strict = false) => {
    const { data, error } = await db<Item[]>('items', {
      query: { collection_id: 'eq.' + collectionId, order: 'created_at.desc,id.desc' }
    })

    if (error) {
      if (strict) throw error
      console.error('Ошибка загрузки предметов:', error.message)
      return
    }
    items.value = data || []
  }

  async function saveItems(collectionId: string, rows: ItemInput[], itemId?: string) {
    const { error, data } = await db<Item>('items', {
      method: itemId ? 'PATCH' : 'POST',
      query: itemId ? { id: 'eq.' + itemId, collection_id: 'eq.' + collectionId } : undefined,
      body: itemId ? rows[0] : rows.map(row => ({ ...row, collection_id: collectionId })),
      single: true
    })
    if (error || !data) throw new Error('Не удалось сохранить предметы. Проверьте подключение и повторите попытку.')
    await fetchItems(collectionId)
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
    saveItems,
    deleteItem
  }
}
