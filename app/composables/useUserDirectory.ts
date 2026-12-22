interface AdminUser {
  id: string
  name: string | null
  email: string | null
  phone: string | null
  created_at: string
  last_sign_in_at: string | null
  confirmed: boolean
  blocked: boolean
  providers: string[]
}

export function useUserDirectory() {
  const db = useLayeroData()
  async function canViewUsers() {
    const { data } = await db<boolean>('rpc/can_view_users', { method: 'POST', single: true, body: {} })
    return data === true
  }
  function listUsers(page: number, search: string) {
    return db<{ users: AdminUser[]; total: number }>('rpc/admin_list_users', {
      method: 'POST', single: true, body: { page_number: page, search_text: search }
    })
  }
  return { canViewUsers, listUsers }
}
