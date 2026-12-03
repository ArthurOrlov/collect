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
  const supabase = useSupabaseClient() as any

  const fetchLatestNews = async (limit = NEWS_PAGE_SIZE): Promise<NewsItem[]> => {
    const { data, error } = await supabase
      .from('news')
      .select('*')
      .eq('published', true)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) {
      console.error('Ошибка загрузки новостей:', error.message)
      return []
    }
    return data || []
  }

  const fetchNewsPage = async (page: number, pageSize = NEWS_PAGE_SIZE): Promise<{ items: NewsItem[]; total: number }> => {
    const from = (page - 1) * pageSize
    const to = from + pageSize - 1

    const { data, count, error } = await supabase
      .from('news')
      .select('*', { count: 'exact' })
      .eq('published', true)
      .order('created_at', { ascending: false })
      .range(from, to)

    if (error) {
      console.error('Ошибка загрузки новостей:', error.message)
      return { items: [], total: 0 }
    }
    return { items: data || [], total: count ?? 0 }
  }

  const fetchNewsById = async (id: string): Promise<NewsItem | null> => {
    const { data, error } = await supabase
      .from('news')
      .select('*')
      .eq('id', id)
      .eq('published', true)
      .maybeSingle()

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
