import type { Collection } from './useCollections'
import type { Item } from './useItems'

export function useItemOrder(collection: Ref<Collection | null>, items: Ref<Item[]>, owner: Ref<boolean>) {
  const db = useLayeroData()
  const grid = ref<HTMLElement>()
  const moving = ref(false)
  const orderError = ref('')
  const ordered = computed(() => {
    const positions = new Map(collection.value?.item_order?.map((id, i) => [id, i]))
    return [...items.value].sort((a, b) => (positions.get(a.id) ?? -1) - (positions.get(b.id) ?? -1))
  })

  async function move(from: number, to: number) {
    const record = collection.value
    if (!record || !owner.value || moving.value || from === to || to < 0 || to >= ordered.value.length) return
    const previous = record.item_order
    const ids = ordered.value.map(item => item.id)
    ids.splice(to, 0, ids.splice(from, 1)[0]!)
    moving.value = true
    orderError.value = ''
    record.item_order = ids
    const { error, data } = await db<Collection>('collections', {
      method: 'PATCH', single: true, query: { id: 'eq.' + record.id, user_id: 'eq.' + record.user_id },
      body: { item_order: ids }
    })
    if (error || !data) {
      record.item_order = previous
      orderError.value = 'Не удалось сохранить порядок. Попробуйте ещё раз.'
    }
    moving.value = false
  }

  watch([grid, owner], async ([el, canEdit], _, cleanup) => {
    if (!el || !canEdit) return
    let cancelled = false
    cleanup(() => { cancelled = true })
    const { default: Sortable } = await import('sortablejs')
    if (cancelled) return
    const sortable = new Sortable(el, {
      handle: '.grip', animation: 160, ghostClass: 'item-ghost',
      onEnd({ item, oldIndex, newIndex }) {
        if (oldIndex == null || newIndex == null || oldIndex === newIndex) return
        // Restore the DOM before Vue applies its keyed list update.
        item.remove()
        el.insertBefore(item, el.children[oldIndex] ?? null)
        move(oldIndex, newIndex)
      }
    })
    cleanup(() => sortable.destroy())
  }, { flush: 'post' })
  return { grid, ordered, move, moving, orderError }
}
