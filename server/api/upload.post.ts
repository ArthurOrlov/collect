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
    config.supabaseServiceKey as string,
    {
      global: {
        headers: {
          Authorization: authHeader
        }
      }
    }
  )

  const { error } = await supabase.storage
    .from('collection-images')
    .upload(fileName, filePart.data, {
      contentType: filePart.type,
      upsert: false,
    })

  if (error) {
    console.error('Ошибка Supabase Storage:', error)
    throw createError({ statusCode: 500, statusMessage: error.message })
  }

  const { data: publicUrlData } = supabase.storage
    .from('collection-images')
    .getPublicUrl(fileName)

  return { publicUrl: publicUrlData.publicUrl }
})