interface Options {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  query?: Record<string, string | number | undefined>
  body?: object
  single?: boolean
  count?: boolean
}

export const useLayeroData = () => {
  const request = useRequestFetch()
  return async function data<T>(table: string, options: Options = {}) {
    const { method = 'GET', query, body, single, count } = options
    const prefer = count ? 'count=exact' : single && body ? 'return=representation' : ''
    try {
      const response = await request.raw('/api/data/rest/v1/' + table, {
        method,
        query,
        body,
        headers: { 'x-lil-collect': '1', ...(prefer && { Prefer: prefer }) }
      })
      const rows = response._data
      const result = single && Array.isArray(rows) ? rows[0] : rows
      const total = Number(response.headers.get('content-range')?.split('/')[1])
      const length = Array.isArray(rows) ? rows.length : 0
      return {
        data: (result ?? null) as T | null,
        error: null,
        count: Number.isFinite(total) ? total : length
      }
    } catch (e: any) {
      return { data: null, error: new Error(e.data?.message || e.message), count: 0 }
    }
  }
}
