export interface ChatContact {
  id: string
  name: string | null
  username: string | null
}
export interface ChatDialog extends ChatContact {
  preview: string
  sent_at: string
  unread: boolean
}
export interface ChatMessage {
  id: number
  body: string
  sent_at: string
  mine: boolean
  unread: boolean
  reported: boolean
}
export interface ChatHistory {
  contact: ChatContact
  messages: ChatMessage[]
  blocked: boolean
  unavailable: boolean
}
export const contactLabel = (contact: ChatContact) =>
  contact.name || (contact.username ? '@' + contact.username : 'Коллекционер #' + contact.id.slice(0, 4))
export const chatTime = (date: string) => new Date(date).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' })

export function useChat() {
  const db = useLayeroData()
  const enabled = useState<boolean | null>('chat-enabled', () => null)
  const unread = useState('chat-unread', () => false)
  const errors: Record<string, string> = {
    disabled: 'Личные сообщения пока недоступны.',
    limit: 'Слишком много сообщений. Подождите минуту.',
    blocked: 'Обмен сообщениями недоступен.',
    missing: 'Профиль не найден.'
  }
  async function request<T = { ok: boolean }>(operation: string, payload: object = {}) {
    const { data, error } = await db<T & { error?: string }>('rpc/chat_api', {
      method: 'POST', single: true, body: { operation, payload }
    })
    if (data?.error === 'disabled') enabled.value = false
    if (error || !data || data.error) {
      throw new Error(errors[data?.error ?? ''] || 'Не удалось выполнить запрос. Попробуйте ещё раз.')
    }
    return data
  }
  return { request, enabled, unread }
}
