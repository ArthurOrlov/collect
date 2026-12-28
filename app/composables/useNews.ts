export interface NewsItem {
  id: string
  created_at: string
  title: string
  excerpt: string | null
  content: string | null
  image_url: string | null
  published: boolean
}

export type NewsSummary = Omit<NewsItem, 'content'>

export const NEWS_PAGE_SIZE = 16

const cardFields = 'id,created_at,title,excerpt,image_url,published'
// Use one calendar for server rendering, hydration and archive filters.
const startOfYear = (year: number) => new Date(Date.UTC(year, 0, 1, -3)).toISOString()
export const newsYear = (ts: string) => Number(new Date(ts).toLocaleString('en-US', { year: 'numeric', timeZone: 'Europe/Moscow' }))

export const useNews = () => {
  const db = useLayeroData()

  const fetchLatestNews = async (limit = 10): Promise<NewsSummary[]> => {
    const { data, error } = await db<NewsSummary[]>('news', {
      query: { select: cardFields, published: 'eq.true', created_at: 'lte.now', order: 'created_at.desc', limit }
    })

    if (error) {
      console.error('Ошибка загрузки новостей:', error.message)
      return []
    }
    return data || []
  }

  const fetchNewsYears = async () => {
    const years: number[] = []
    // Jump to the last publication before each year, skipping gaps in the archive.
    let before = 'lte.now'
    while (true) {
      const { data, error } = await db<Pick<NewsItem, 'created_at'>[]>('news', {
        query: { select: 'created_at', published: 'eq.true', created_at: before, order: 'created_at.desc', limit: 1 }
      })
      if (error) throw error
      if (!data?.length) return years
      const year = newsYear(data[0]!.created_at)
      if (!Number.isFinite(year) || year >= (years.at(-1) ?? Infinity)) return years
      years.push(year)
      before = 'lt.' + startOfYear(year)
    }
  }

  const fetchNewsPage = async (page: number, year?: number) => {
    const { data, count, error } = await db<NewsSummary[]>('news', {
      count: true,
      query: {
        select: cardFields,
        published: 'eq.true',
        created_at: 'lte.now',
        and: year ? `(created_at.gte.${startOfYear(year)},created_at.lt.${startOfYear(year + 1)})` : undefined,
        order: 'created_at.desc,id.desc',
        offset: (page - 1) * NEWS_PAGE_SIZE,
        limit: NEWS_PAGE_SIZE
      }
    })
    if (error) throw error
    return { items: data ?? [], total: count }
  }

  const fetchNewsById = async (id: string): Promise<NewsItem | null> => {
    const { data, error } = await db<NewsItem>('news', {
      single: true,
      query: { select: cardFields + ',content', id: 'eq.' + id, published: 'eq.true', created_at: 'lte.now' }
    })

    if (error) throw error
    return data
  }

  return { fetchLatestNews, fetchNewsYears, fetchNewsPage, fetchNewsById }
}

export const formatNewsDate = (ts: string, timeZone?: string) =>
  new Date(ts).toLocaleString('ru-RU', { timeZone, day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })
