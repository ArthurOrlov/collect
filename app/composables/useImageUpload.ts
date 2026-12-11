import { normalizeHeicFile } from 'heic-normalize'

const SIDES = [1600, 1200, 900, 700, 550, 420, 340, 280]
const QUALITIES = [0.85, 0.7, 0.55, 0.4]

const compressImage = async (file: File, targetBytes: number): Promise<File> => {
  if (!file.type.startsWith('image/') || file.type === 'image/gif' || file.type === 'image/svg+xml') return file
  if (file.size <= targetBytes) return file

  try {
    const bitmap = await createImageBitmap(file)
    const longest = Math.max(bitmap.width, bitmap.height)
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')!
    let best: Blob | null = null

    for (const side of SIDES) {
      const scale = Math.min(1, side / longest)
      canvas.width = Math.max(1, Math.round(bitmap.width * scale))
      canvas.height = Math.max(1, Math.round(bitmap.height * scale))
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)

      for (const quality of QUALITIES) {
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', quality))
        if (!blob) continue
        best = blob
        if (blob.size <= targetBytes) {
          return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.webp', { type: 'image/webp' })
        }
      }
    }

    if (!best || best.size >= file.size) return file
    return new File([best], file.name.replace(/\.[^.]+$/, '') + '.webp', { type: 'image/webp' })
  } catch {
    return file
  }
}

const CLOUDINARY_MAX_BYTES = 500 * 1024

const uploadToCloudinary = async (file: File, cloud: string, preset: string): Promise<string> => {
  const body = new FormData()
  body.append('file', file)
  body.append('upload_preset', preset)

  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, {
    method: 'POST',
    body,
    signal: AbortSignal.timeout(30000)
  })
  const json = await response.json().catch(() => null)
  if (!response.ok || !json?.secure_url) {
    throw new Error(json?.error?.message || `Cloudinary ${response.status}`)
  }
  return json.secure_url as string
}

export const useImageUpload = () => {
  const supabase = useSupabaseClient() as any
  const config = useRuntimeConfig().public
  const maxKb = Number(config.maxUploadKb) || 2048
  const cloud = String(config.cloudinaryCloud || '')
  const preset = String(config.cloudinaryPreset || '')
  const useCloudinary = !!(cloud && preset)

  const uploadImage = async (original: File): Promise<string | null> => {
    let safeFile = original

    try {
      safeFile = await normalizeHeicFile(original)
    } catch (err) {
      console.warn('HEIC конвертация не удалась, грузим как есть')
    }

    if (useCloudinary) {
      try {
        const file = await compressImage(safeFile, CLOUDINARY_MAX_BYTES)
        return await uploadToCloudinary(file, cloud, preset)
      } catch (err: any) {
        console.error('Ошибка загрузки фото:', err?.message)
        return null
      }
    }

    const file = await compressImage(safeFile, maxKb * 1024)
    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg'
    const fileName = `${crypto.randomUUID()}.${ext}`

    const timeout = new Promise<{ error: { message: string } }>((resolve) =>
      setTimeout(() => resolve({ error: { message: 'Превышено время ожидания загрузки' } }), 20000)
    )

    const { error } = await Promise.race([
      supabase.storage
        .from('collection-images')
        .upload(fileName, file, { contentType: file.type, upsert: false }),
      timeout
    ])

    if (error) {
      console.error('Ошибка загрузки фото:', error.message)
      return null
    }

    const { data } = supabase.storage.from('collection-images').getPublicUrl(fileName)
    return data.publicUrl
  }

  return { uploadImage }
}