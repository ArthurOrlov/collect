import type { Collection } from './useCollections'

export function useFavorites() {
  const db = useLayeroData()
  const user = useLayeroUser()
  const owner = useState<string | null>('favorites-owner', () => null)
  const list = useState<Collection[]>('favorites-list', () => [])
  const status = useState<'idle' | 'loading' | 'ready' | 'error'>('favorites-status', () => 'idle')
  const pending = useState<Record<string, boolean>>('favorites-pending', () => ({}))
  const favorites = computed(() => owner.value === user.value?.id ? list.value : [])
  const savedIds = computed(() => new Set(favorites.value.map(c => c.id)))

  async function load(refresh = false) {
    const viewer = user.value?.id
    if (!viewer) return
    if (owner.value !== viewer) {
      owner.value = viewer
      list.value = []
      pending.value = {}
      status.value = 'idle'
    }
    if (status.value === 'loading' || (!refresh && status.value !== 'idle')) return
    status.value = 'loading'
    const { data } = await db<Collection[]>('rpc/get_collection_favorites', { method: 'POST', body: {} })
    if (owner.value !== viewer) return
    if (!Array.isArray(data)) {
      status.value = 'error'
      return
    }
    list.value = data
    status.value = 'ready'
  }

  async function toggle(collection: Collection) {
    const viewer = user.value?.id
    const id = collection.id
    if (!viewer || viewer === collection.user_id || pending.value[id] || status.value !== 'ready') return false
    const desired = !savedIds.value.has(id)
    pending.value[id] = true
    try {
      const { data } = await db<{ saved: boolean }>('rpc/set_collection_favorite', {
        method: 'POST', body: { target_id: id, desired }
      })
      if (data?.saved !== desired || owner.value !== viewer) return false
      list.value = list.value.filter(c => c.id !== id)
      if (desired) list.value.unshift(collection)
      return true
    } finally {
      if (owner.value === viewer) delete pending.value[id]
    }
  }

  return { favorites, savedIds, status, pending, load, toggle }
}
