type Likes = Record<string, { count: number; liked: boolean }>

// Cards mounted in the same render share a single request, including slider copies.
const queued = new Set<string>()

export function useCollectionLike(id: () => string) {
  const db = useLayeroData()
  const user = useLayeroUser()
  const likes = useState<Likes>('collection-likes', () => ({}))
  const busy = useState<Record<string, boolean>>('like-pending', () => ({}))
  const pending = computed(() => !!busy.value[id()])
  const state = computed(() => likes.value[id()])

  if (import.meta.client) {
    watch([id, () => user.value?.id], ([key, viewer]) => {
      if (queued.has(key)) return
      queued.add(key)
      if (queued.size > 1) return
      queueMicrotask(async () => {
        const ids = [...queued]
        queued.clear()
        const { data } = await db<Likes>('rpc/get_collection_likes', { method: 'POST', body: { ids } })
        if (!data || viewer !== user.value?.id) return
        for (const key of ids) {
          if (data[key] && !busy.value[key]) likes.value[key] = data[key]
        }
      })
    }, { immediate: true })
  }

  async function setLiked(desired: boolean) {
    const key = id()
    busy.value[key] = true
    try {
      const { data } = await db<Likes>('rpc/set_collection_like', {
        method: 'POST', body: { target_id: key, desired }
      })
      if (!data?.[key]) return false
      likes.value[key] = data[key]
      return true
    } finally {
      delete busy.value[key]
    }
  }
  return { state, pending, setLiked }
}
