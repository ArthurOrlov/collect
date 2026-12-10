import { createClient } from '@supabase/supabase-js'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  
  const authHeader = getHeader(event, 'authorization')
  if (!authHeader) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }

  const formData = await readMultipartFormData(event)
  if (!formData || formData.length === 0) {
    throw createError({ statusCode: 400, statusMessage: 'No file provided' })
  }

  const filePart = formData.find((part) => part.name === 'file')
  if (!filePart || !filePart.data) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid file data' })
  }

  const fileExt = filePart.filename?.split('.').pop() || 'jpg'
  const fileName = `${crypto.randomUUID()}.${fileExt}`

  const supabase = createClient(
    config.supabaseUrl as string,
    config.supabaseServiceKey as string
  )

  const token = authHeader.replace(/^Bearer\s+/i, '')
  let userId: string | null = null
  try {
    const { data: userData, error: userError } = await supabase.auth.getUser(token)
    if (!userError) userId = userData.user?.id ?? null
    else if (userError.status && userError.status >= 500) throw userError
  } catch (e: any) {
    throw createError({ statusCode: 502, statusMessage: `Auth: ${e.message} ${e.cause?.code || e.cause?.message || ''}` })
  }
  if (!userId) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }

  let error: { message: string } | null = null
  try {
    const result = await supabase.storage
      .from('collection-images')
      .upload(fileName, filePart.data, {
        contentType: filePart.type,
        upsert: false,
      })
    error = result.error
  } catch (e: any) {
    error = { message: `${e.message} ${e.cause?.code || e.cause?.message || ''}` }
  }

  if (error) {
    console.error('Ошибка Supabase Storage:', error)
    throw createError({ statusCode: 500, statusMessage: error.message })
  }

  const { data: publicUrlData } = supabase.storage
    .from('collection-images')
    .getPublicUrl(fileName)

  return { publicUrl: publicUrlData.publicUrl }
})