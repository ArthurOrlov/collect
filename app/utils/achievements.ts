import type { CollectorSummary } from '~/composables/useCollector'

export const collectorRanks = [
  { minimum: 0, name: 'Новичок' },
  { minimum: 3, name: 'Начинающий коллекционер' },
  { minimum: 6, name: 'Коллекционер' },
  { minimum: 9, name: 'Опытный коллекционер' },
  { minimum: 12, name: 'Коллекционер-Мастер' }
]

export function collectorAchievements(stats: CollectorSummary, collections: number) {
  function goal(id: string, name: string, description: string, value: number, target = 1) {
    return { id, name, description, target, progress: Math.min(value, target), earned: value >= target }
  }

  const goals = [
    goal('first', 'Первая витрина', 'Открыть для всех первую коллекцию.', collections),
    goal('exhibit', 'Первый экспонат', 'Добавить первый предмет в публичную коллекцию.', stats.items),
    goal('address', 'Свой адрес', 'Выбрать короткий адрес профиля с именем после @.', Number(!!stats.username)),
    goal('pin', 'На видном месте', 'Закрепить публичную коллекцию в профиле.', Number(!!stats.pinned_collection_id)),
    goal('five', 'Дай пять', 'Собрать 5 предметов в публичных коллекциях.', stats.items, 5),
    goal('ten', 'Первая десятка', 'Собрать 10 предметов в публичных коллекциях.', stats.items, 10),
    goal('trio', 'Три витрины', 'Открыть для всех 3 коллекции.', collections, 3),
    goal('gallery', 'Своя галерея', 'Открыть для всех 5 коллекций.', collections, 5),
    goal('museum', 'Маленький музей', 'Открыть для всех 10 коллекций.', collections, 10),
    goal('curator', 'Куратор', 'Открыть для всех 20 коллекций.', collections, 20),
    goal('gatherer', 'Собиратель', 'Собрать 25 предметов в публичных коллекциях.', stats.items, 25),
    goal('archive', 'Личный архив', 'Собрать 50 предметов в публичных коллекциях.', stats.items, 50),
    goal('century', 'Сотня историй', 'Собрать 100 предметов в публичных коллекциях.', stats.items, 100),
    goal('heart', 'Первый лайк', 'Получить первый лайк на свою коллекцию.', stats.likes),
    goal('recognition', 'Признание', 'Получить 10 лайков на свои публичные коллекции.', stats.likes, 10),
    goal('favorite', 'Любимец публики', 'Получить 50 лайков на свои публичные коллекции.', stats.likes, 50),
    goal('reader', 'Первая подписка', 'Подписаться на одного коллекционера.', stats.following),
    goal('inspiration', 'В поисках идей', 'Подписаться на 5 коллекционеров.', stats.following, 5),
    goal('fan', 'Первый поклонник', 'Привлечь первого подписчика.', stats.followers),
    goal('friends', 'Круг друзей', 'Собрать 5 подписчиков.', stats.followers, 5)
  ]
  const earned = goals.filter(g => g.earned)
  const rank = collectorRanks.filter(r => earned.length >= r.minimum).at(-1)!
  return { goals, earned, rank, path: '/achievements/' + stats.id }
}

export type CollectorAchievements = ReturnType<typeof collectorAchievements>
