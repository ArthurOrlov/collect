export interface NewsItem {
  id: string
  created_at: string
  title: string
  excerpt: string | null
  content: string | null
  image_url: string | null
  published: boolean
}

export const NEWS_PAGE_SIZE = 10

export const useNews = () => {
  const db = useLayeroData()

  const fetchLatestNews = async (limit = NEWS_PAGE_SIZE): Promise<NewsItem[]> => {
    const { data, error } = await db<NewsItem[]>('news', {
      query: { published: 'eq.true', order: 'created_at.desc', limit }
    })

    if (error) {
      console.error('Ошибка загрузки новостей:', error.message)
      return []
    }
    return data || []
  }

  const fetchNewsPage = async (
    page: number,
    pageSize = NEWS_PAGE_SIZE
  ): Promise<{ items: NewsItem[]; total: number }> => {
    const from = (page - 1) * pageSize

    const { data, count, error } = await db<NewsItem[]>('news', {
      count: true,
      query: { published: 'eq.true', order: 'created_at.desc', offset: from, limit: pageSize }
    })

    if (error) {
      console.error('Ошибка загрузки новостей:', error.message)
      return { items: [], total: 0 }
    }
    return { items: data || [], total: count ?? 0 }
  }

  const fetchNewsById = async (id: string): Promise<NewsItem | null> => {
    const { data, error } = await db<NewsItem>('news', {
      single: true,
      query: { id: 'eq.' + id, published: 'eq.true' }
    })

    if (error) {
      console.error('Ошибка загрузки новости:', error.message)
      return null
    }
    return data
  }

  return { fetchLatestNews, fetchNewsPage, fetchNewsById }
}

export const formatNewsDate = (ts: string) =>
  new Date(ts).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })
