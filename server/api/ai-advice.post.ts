import { serverSupabaseUser } from '#supabase/server'

interface AdviceItem {
  title?: unknown
  description?: unknown
}

const MAX_ITEMS = 50

const clean = (value: unknown, max: number) =>
  typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max) : ''

export default defineEventHandler(async (event) => {
  const user = await serverSupabaseUser(event)
  if (!user) {
    throw createError({ statusCode: 401, statusMessage: 'Войдите, чтобы воспользоваться ИИ' })
  }

  const body = await readBody(event)
  const collectionTitle = clean(body?.collectionTitle, 120)
  const collectionDescription = clean(body?.collectionDescription, 500)
  const rawItems: AdviceItem[] = Array.isArray(body?.items) ? body.items.slice(0, MAX_ITEMS) : []

  const itemLines = rawItems
    .map((i) => {
      const title = clean(i?.title, 120)
      const description = clean(i?.description, 200)
      if (!title) return ''
      return description ? `${title} (${description})` : title
    })
    .filter(Boolean)

  if (itemLines.length === 0) {
    throw createError({ statusCode: 400, statusMessage: 'В коллекции нет предметов для анализа' })
  }

  const apiKey = useRuntimeConfig(event).deepseekApiKey
  if (!apiKey) {
    throw createError({ statusCode: 500, statusMessage: 'API ключ DeepSeek не настроен' })
  }

  const systemPrompt = `Ты — экспертный коллекционер и консультант.
Отвечай на русском языке, строго в таком формате:
1. Начни с фразы: "Анализирую вашу коллекцию..."
2. Кратко опиши, что представляет собой коллекция (1-2 предложения).
3. Дай нумерованный список конкретных предметов, которых не хватает, с короткой причиной для каждого. Количество выбери сам: столько, сколько действительно имеет смысл, но не больше 10. Не добавляй пункты для заполнения списка, только то, что реально подходит этой коллекции.
4. В конце напиши короткое мотивирующее заключение.
Пиши исключительно на русском языке. Запрещено использовать иероглифы, китайские, японские и корейские символы, а также слова на других языках. Допустимы только русские слова, цифры и обычная пунктуация. Названия брендов и моделей, если они общеизвестны, можно писать латиницей.
Не используй markdown-разметку (никаких звёздочек и решёток), сложные термины не нужны, пиши дружелюбно и по делу.`

  const userPrompt = [
    `Моя коллекция называется "${collectionTitle || 'Без названия'}".`,
    collectionDescription ? `Описание: ${collectionDescription}.` : '',
    `Что в ней уже есть: ${itemLines.join('; ')}.`,
    'Подскажи, каких предметов не хватает.'
  ].filter(Boolean).join(' ')

  try {
    const response = await $fetch<any>('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: {
        model: 'deepseek-flash',
        thinking: { type: 'disabled' },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.7,
        max_tokens: 1500
      },
      timeout: 30000
    })

    const advice = response?.choices?.[0]?.message?.content
    if (typeof advice !== 'string' || !advice.trim()) {
      throw new Error('Пустой ответ ИИ')
    }

    const cleaned = advice
      .replace(/[\u2E80-\u9FFF\uAC00-\uD7AF\uF900-\uFAFF\uFF00-\uFFEF]/g, '')
      .replace(/[ \t]{2,}/g, ' ')
      .trim()
    if (!cleaned) throw new Error('Пустой ответ ИИ')

    return { advice: cleaned }
  } catch (error: any) {
    console.error('Ошибка DeepSeek:', error?.data || error?.message)
    const status = error?.statusCode ?? error?.response?.status
    const message =
      status === 402 ? 'На счёте ИИ закончились средства'
      : status === 401 ? 'Неверный API ключ DeepSeek'
      : status === 429 ? 'Слишком много запросов, попробуйте позже'
      : 'Ошибка при запросе к ИИ'
    throw createError({ statusCode: 502, statusMessage: message })
  }
})
