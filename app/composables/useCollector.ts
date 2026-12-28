export interface CollectorSettings {
  username: string | null
  cover_url: string | null
  pinned_collection_id: string | null
}

export interface CollectorSummary extends CollectorSettings {
  id: string
  followers: number
  following: number
  subscribed: boolean
  items: number
  likes: number
}

export const collectorPath = (id: string, username?: string | null) =>
  username ? '/@' + username : '/u/' + id

export function useCollector() {
  const db = useLayeroData()
  async function summary(id: string | null, handle: string | null = null) {
    const { data, error } = await db<CollectorSummary>('rpc/collector_summary', {
      method: 'POST', single: true, body: { target_id: id, handle }
    })
    if (error && handle) throw error
    return data
  }
  async function follow(id: string, desired: boolean) {
    const { data, error } = await db<CollectorSummary>('rpc/set_collector_follow', {
      method: 'POST', single: true, body: { target_id: id, desired }
    })
    if (error || !data?.id) throw new Error('Не удалось изменить подписку.')
    return data
  }
  return { summary, follow }
}
