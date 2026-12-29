<template>
  <div v-if="collection" class="container page">
    <NuxtLink :to="user ? '/my' : '/'" class="back">
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 5-5 5 5 5" /></svg>
      Все коллекции
    </NuxtLink>

    <div class="top-row">
    <div class="collection-header">
      <div class="media collection-image">
        <img v-if="collection.image_url" :src="collection.image_url" :alt="collection.title" />
        <ImagePlaceholder v-else />
      </div>
      <div class="collection-info">
        <h1>{{ collection.title }}</h1>
        <p class="desc">{{ collection.description || 'Без описания' }}</p>

        <div v-if="collectionTags.length" class="tag-list">
          <span v-for="tag in collectionTags" :key="tag" class="tag" :title="tag">
            {{ tag.replaceAll(' / ', ' › ') }}
          </span>
        </div>

        <NuxtLink v-if="collection.is_public" :to="'/u/' + collection.user_id">Профиль коллекционера</NuxtLink>
        <p class="date">Создано {{ formatDate(collection.created_at) }}</p>

        <div class="header-actions">
          <CollectionLike v-if="collection.is_public" :collection="collection" />
          <CollectionFavorite v-if="collection.is_public && !isOwner" :collection="collection" />
          <button type="button" class="btn btn-secondary" @click="showShare = true">
            <AppIcon name="share" />
            Поделиться коллекцией
          </button>
          <button v-if="isOwner" type="button" class="btn btn-secondary" @click="showCollectionForm = true">
            <AppIcon name="edit" />
            Редактировать
          </button>
          <button v-if="isOwner" type="button" class="btn btn-secondary btn-delete" @click="showDeleteConfirm = true">
            Удалить
          </button>
        </div>
      </div>
    </div>

    <aside v-if="isOwner && (items.length || analysis?.advice)" class="ai-block">
      <AiLilLogo :size="28" />
      <p class="ai-sub">
        ИИ сопоставит название коллекции с карточками и подскажет, каких предметов может не хватать. Последний результат виден только вам.
      </p>
      <button type="button" class="btn btn-primary ai-btn" :disabled="aiLoading || restoring || !items.length" @click="generateAdvice">
        {{ restoring ? 'Загрузка…' : aiLoading ? 'Генерируем...' : analysis?.advice ? 'Сгенерировать заново' : 'Сгенерировать' }}
      </button>
      <p class="ai-note">
        Название, описание и список предметов коллекции передаются сервису DeepSeek для формирования ответа.
        Ответ создан нейросетью, носит справочный характер и может быть неточным.
        <NuxtLink to="/privacy">Подробнее</NuxtLink>
      </p>
      <p v-if="aiError" class="ai-error">{{ aiError }}</p>
      <template v-if="analysis?.advice">
        <p class="ai-note">Анализ от {{ new Date(analysis.generated_at).toLocaleString('ru-RU') }}</p>
        <p v-if="analysis.stale" class="ai-sub">Коллекция изменилась. Этот анализ относится к прежнему составу.</p>
        <div class="ai-result">{{ analysis.advice }}</div>
      </template>
    </aside>
    </div>

    <div class="items-section">
      <div class="page-header">
        <h2 class="section-title">Предметы в коллекции</h2>
        <div v-if="isOwner" class="page-actions">
          <button type="button" class="btn btn-secondary" @click="handleAddClick(true)">Добавить из фото</button>
          <button type="button" class="btn btn-primary" @click="handleAddClick(false)">
            <AppIcon name="plus" /> Добавить предмет
          </button>
        </div>
      </div>

      <p v-if="orderError" class="form-error" role="alert">{{ orderError }}</p>
      <div v-if="items.length === 0" class="empty">
        В этой коллекции пока нет предметов.
      </div>

      <div v-else ref="grid" class="grid" :aria-busy="moving">
        <ItemCard
          v-for="(item, i) in ordered"
          :movable="isOwner && !!collection.item_order && ordered.length > 1"
          @move="move(i, i + $event)"
          :key="item.id"
          :item="item"
          :editable="isOwner"
          :author-id="collection.is_public && !isOwner ? collection.user_id : undefined"
          @edit="openEditForm"
          @delete="onDelete"
        />
      </div>
    </div>

    <ItemForm
      v-if="showForm"
      :item-to-edit="itemToEdit"
      @close="closeForm"
      :bulk="bulk"
      :extended="!!collection.item_order"
      :remaining="remaining"
      :save="onSave"
    />

    <CollectionForm
      v-if="showCollectionForm && collection"
      :saving="savingCollection"
      :collection-to-edit="collection"
      :extra-tags="customTags"
      @close="showCollectionForm = false"
      @save="onSaveCollection"
    />

    <ConfirmModal
      v-if="showDeleteConfirm"
      title="Удалить коллекцию?"
      text="Коллекция и все её предметы будут удалены без возможности восстановления."
      :busy="deleting"
      @cancel="showDeleteConfirm = false"
      @confirm="onDeleteCollection"
    />

    <ShareModal
      v-if="showShare && shareUrl"
      :url="shareUrl"
      title="Поделиться коллекцией"
      :description="shareDescription"
      @close="showShare = false"
    />

    <LimitModal
      v-if="showLimitModal"
      text="В одной коллекции можно разместить не более 15 предметов."
      @close="showLimitModal = false"
    />
  </div>

</template>

<script setup lang="ts">
import { savedAnalysis } from '#shared/advice'
import type { Collection } from '~/composables/useCollections'
import type { Item, ItemInput } from '~/composables/useItems'

const route = useRoute()
const { collections, recommended, fetchCollections, fetchRecommendedCollections, fetchCollectionById, updateCollection, deleteCollection } = useCollections()
const { items, fetchItems, saveItems, deleteItem } = useItems()
const { isPremium, fetchProfile } = useUserProfile()
const user = useLayeroUser()
const collection = ref<Collection | null>(null)
const showForm = ref(false)
const showLimitModal = ref(false)
const showShare = ref(false)
const showCollectionForm = ref(false)
const savingCollection = ref(false)
const showDeleteConfirm = ref(false)
const deleting = ref(false)
const itemToEdit = ref<Item | null>(null)


const shareUrl = computed(() =>
  import.meta.client && collection.value ? `${window.location.origin}/collections/${collection.value.id}` : ''
)

const shareDescription = computed(() =>
  collection.value?.is_public
    ? 'Любой, у кого есть эта ссылка, сможет посмотреть коллекцию и её предметы.'
    : 'Эта коллекция приватная: по ссылке её сможете открыть только вы.'
)

const customTags = computed(() =>
  rankTags([...recommended.value.map(c => c.tags), ...collections.value.map(c => c.tags)])
    .filter(t => !isTaxonomyTag(t))
)

const collectionTags = computed(() =>
  (collection.value?.tags ?? []).map(canonicalTag).filter(Boolean)
)

const isOwner = computed(() => {
  const id = user.value?.id
  return !!id && !!collection.value && collection.value.user_id === id
})

const { grid, ordered, move, moving, orderError } = useItemOrder(collection, items, isOwner)
const bulk = ref(false)
const remaining = computed(() => isPremium.value ? Infinity : Math.max(0, 15 - items.value.length))

const initial = await usePublicRecord('collection', async id => {
  const record = await fetchCollectionById(id)
  if (!record || (!record.is_public && record.user_id !== user.value?.id)) return null
  await fetchItems(id, true)
  return { record, items: items.value }
})
collection.value = initial.record
items.value = initial.items

usePageSeo(() => {
  const c = collection.value
  if (!c?.is_public) return { title: 'Моя коллекция — lil collect', description: 'Личная коллекция', noindex: true }
  return {
    type: 'CollectionPage',
    title: c.title + ' — lil collect',
    description: c.description?.trim() || 'Коллекция «' + c.title + '» на lil collect. ' + items.value.slice(0, 5).map(item => item.title).join(', '),
    image: c.image_url || items.value[0]?.image_url
  }
})

onMounted(async () => {
  if (!isOwner.value) return
  await Promise.all([fetchProfile(), fetchCollections(), fetchRecommendedCollections(), restoreAdvice(initial.record.id)])
})

const onSaveCollection = async (data: {
  title: string
  description: string
  imageFile: File | null
  removeImage: boolean
  isPublic: boolean
  tags: string[]
}) => {
  if (!collection.value || savingCollection.value) return
  savingCollection.value = true
  try {
    const updated = await updateCollection(collection.value.id, {
      ...data,
      currentImageUrl: collection.value.image_url
    })
    if (updated) {
      collection.value = updated
      showCollectionForm.value = false
    }
  } finally {
    savingCollection.value = false
  }
}

const onDeleteCollection = async () => {
  if (!collection.value || deleting.value) return
  deleting.value = true
  try {
    const ok = await deleteCollection(collection.value.id)
    if (ok) await navigateTo('/my')
  } finally {
    deleting.value = false
    showDeleteConfirm.value = false
  }
}

const handleAddClick = (multiple: boolean) => {
  bulk.value = multiple
  if (!remaining.value) {
    showLimitModal.value = true
    return
  }
  openCreateForm()
}

const openCreateForm = () => {
  itemToEdit.value = null
  showForm.value = true
}

const openEditForm = (item: Item) => {
  bulk.value = false
  itemToEdit.value = item
  showForm.value = true
}

const closeForm = () => {
  showForm.value = false
  itemToEdit.value = null
}

const onSave = async (rows: ItemInput[]) => {
  if (!collection.value || !isOwner.value) throw new Error('Коллекция недоступна.')
  if (!itemToEdit.value && rows.length > remaining.value) throw new Error('Превышен лимит предметов.')
  await saveItems(collection.value.id, rows, itemToEdit.value?.id)
}

const onDelete = async (id: string) => {
  if (!collection.value) return
  await deleteItem(id, collection.value.id)
}

interface Analysis {
  advice: string
  generated_at: string
  stale: boolean
}
const db = useLayeroData()
const aiLoading = ref(false)
const restoring = ref(true)
const analysis = ref<Analysis | null>(null)
const aiError = ref('')

async function restoreAdvice(id: string) {
  const { data, error } = await db<Analysis>('rpc/get_collection_advice', {
    method: 'POST', single: true, body: { target_id: id, include_source: false }
  })
  if (error) aiError.value = 'Не удалось загрузить сохранённый анализ.'
  analysis.value = data?.advice ? { ...data, advice: savedAnalysis(data.advice) } : null
  restoring.value = false
}

watch(() => JSON.stringify([collection.value?.title, collection.value?.description, items.value.map(i => [i.title, i.description])]), () => {
  if (analysis.value) analysis.value.stale = true
})

async function generateAdvice() {
  if (!collection.value || !isOwner.value || aiLoading.value || restoring.value) return
  aiLoading.value = true
  aiError.value = ''
  try {
    analysis.value = await $fetch<Analysis>('/api/ai-advice', {
      method: 'POST', headers: { 'x-lil-collect': '1' }, body: { collectionId: collection.value.id }
    })
  } catch (e: any) {
    aiError.value = e?.data?.message || 'Не удалось получить ответ ИИ'
  } finally {
    aiLoading.value = false
  }
}

const formatDate = (ts: string) =>
  new Date(ts).toLocaleDateString('ru-RU', {
    timeZone: 'Europe/Moscow', day: 'numeric', month: 'long', year: 'numeric',
  })
</script>

<style scoped>
.back {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 20px;
  font-size: 14px;
  color: var(--text-2);
  text-decoration: none;
  transition: color .15s;
}
.back:hover { color: var(--text); }
.back svg { width: 16px; height: 16px; }

.collection-header {
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: 32px;
  margin-bottom: 48px;
  background: var(--surface);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-md);
  overflow: hidden;
}

.collection-image { min-height: 240px; }

.collection-info { padding: 32px 32px 32px 0; }
.collection-info h1 { font-size: 26px; margin-bottom: 12px; }
.desc {
  margin-bottom: 16px;
  line-height: 1.6;
  color: var(--text-2);
}
.collection-info .tag-list { margin-bottom: 20px; }
.date { font-size: 13px; color: var(--text-3); }
.btn-delete { color: var(--danger); }
.header-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 24px; }

.top-row {
  display: flex;
  align-items: stretch;
  gap: 24px;
  margin-bottom: 48px;
}
.top-row .collection-header { flex: 1 1 0; min-width: 0; margin-bottom: 0; }
.ai-block {
  flex: 1 1 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 14px;
  max-height: 460px;
  padding: 28px;
  overflow-y: auto;
  background: linear-gradient(160deg, #fff4ec 0%, var(--surface) 45%, var(--accent-soft) 100%);
  border: 1px solid var(--border);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-md);
}
.ai-sub { margin: 0; font-size: 14px; line-height: 1.65; color: var(--text-2); }
.ai-btn { margin-top: auto; }
.ai-result {
  width: 100%;
  padding: 14px 16px;
  font-size: 14px;
  line-height: 1.65;
  white-space: pre-wrap;
  background: var(--surface);
  border-radius: var(--radius);
}
.ai-note { margin: 0; font-size: 12px; line-height: 1.55; color: var(--text-3); }
.ai-note a { color: var(--accent-ink); text-decoration: underline; }
.ai-error { margin: 0; font-size: 14px; color: var(--danger); }

.items-section .page-header { margin-bottom: 20px; flex-wrap: wrap; }
.items-section .page-actions { flex-wrap: wrap; }
.items-section :deep(.item-ghost) { opacity: .35; }
.items-section .section-title { margin-bottom: 0; }

@media (max-width: 700px) {
  .collection-header { grid-template-columns: 1fr; gap: 0; }
  .collection-image { min-height: 0; aspect-ratio: 16 / 10; }
  .collection-info { padding: 20px; }
  .top-row { flex-direction: column; margin-bottom: 32px; }
  .top-row .collection-header { flex: none; margin-bottom: 0; }
  .ai-block { flex: none; max-height: none; }
}
</style>
