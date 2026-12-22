import type { NewsItem } from './useNews'

export type EditorNews = NewsItem & { draft_publish_at: string | null }
export type NewsDraft = Omit<NewsItem, 'id' | 'created_at'> & { id: string | null; publish_at: string | null }

export function useNewsEditor() {
  const db = useLayeroData()

  async function canEditNews() {
    const { data } = await db<boolean>('rpc/can_edit_news', { method: 'POST', body: {}, single: true })
    return data === true
  }

  async function listNews(page: number) {
    return db<EditorNews[]>('news', {
      count: true,
      query: { order: 'created_at.desc,id.desc', offset: (page - 1) * NEWS_PAGE_SIZE, limit: NEWS_PAGE_SIZE }
    })
  }

  async function saveNews(article: NewsDraft) {
    const { data, error } = await db<{ id: string; published: boolean }>('rpc/save_news', {
      method: 'POST', single: true, body: { article }
    })
    if (error || !data?.id || data.published !== article.published) throw new Error('Не удалось сохранить новость. Проверьте подключение и права доступа.')
  }

  return { canEditNews, listNews, saveNews }
}
