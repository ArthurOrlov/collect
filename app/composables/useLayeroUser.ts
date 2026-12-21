export const useLayeroUser = () => useState<{ id: string } | null>('layero-user', () => null)

export function useLayeroAuth() {
  const user = useLayeroUser()
  return async (
    action: 'register' | 'login' | 'logout' | 'recover' | 'password' | 'callback',
    fields: Record<string, string> = {}
  ) => {
    try {
      const result = await $fetch<{ id: string } | null>('/api/auth', {
        method: 'POST',
        headers: { 'x-lil-collect': '1' },
        body: { ...fields, action }
      })
      if (action !== 'recover' && action !== 'password') user.value = result || null
      return result
    } catch (e: any) {
      throw new Error(e.data?.message || 'Не удалось выполнить запрос')
    }
  }
}
