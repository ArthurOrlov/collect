// Distinguish missing records from a temporary Layero outage.
export async function usePublicRecord<T extends object>(kind: string, load: (id: string) => Promise<T | null>): Promise<T> {
  const id = String(useRoute().params.id)
  const handle = kind === 'profile' && useRoute().path.startsWith('/@')
  if (handle ? !/^[a-z0-9_]{3,30}$/i.test(id) : !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id))
    throw createError({ statusCode: 404, statusMessage: 'Page Not Found', fatal: import.meta.client })
  const { data, error } = await useAsyncData(kind + (handle ? ':@' : ':') + id, async () => ({ record: await load(id) }))
  if (error.value) throw createError({ statusCode: 503, statusMessage: 'Service Unavailable', fatal: import.meta.client })
  if (!data.value?.record) throw createError({ statusCode: 404, statusMessage: 'Page Not Found', fatal: import.meta.client })
  return data.value.record
}
