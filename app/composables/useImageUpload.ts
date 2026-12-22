import { normalizeHeicFile } from 'heic-normalize'

// Only the card version is resized. Keep the full image for the viewer.
async function makePreview(file: File, targetBytes: number): Promise<Blob | null> {
  if (file.size <= targetBytes || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return null
  let bitmap: ImageBitmap | undefined
  try {
    if (file.type !== 'image/jpeg') {
      const header = new TextDecoder('latin1').decode(await file.slice(0, 65536).arrayBuffer())
      if (header.includes('acTL') || header.includes('ANIM')) return null
    }

    bitmap = await createImageBitmap(file)
    const scale = Math.min(1, 1280 / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))
    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close()
    bitmap = undefined

    // The target is soft: never sacrifice more detail just to hit a byte limit.
    let best: Blob | null = null
    for (const quality of [0.94, 0.9]) {
      const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/webp', quality))
      if (!blob || blob.type !== 'image/webp') break
      if (!best || blob.size < best.size) best = blob
      if (blob.size <= targetBytes) break
    }
    return best && best.size < file.size * 0.8 ? best : null
  } catch {
    return null
  } finally {
    bitmap?.close()
  }
}

async function uploadObject(name: string, file: Blob) {
  await $fetch('/api/data/storage/v1/object/collection-images/' + name, {
    method: 'POST', body: file, timeout: 60000,
    headers: { 'x-lil-collect': '1', 'Content-Type': file.type }
  })
}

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

// Only the cropped square is uploaded, without the source photo or its metadata.
export async function prepareAvatar(original: File): Promise<Blob> {
  const bitmap = await createImageBitmap(await normalizeHeicFile(original))
  try {
    const side = Math.min(bitmap.width, bitmap.height)
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = Math.min(384, side)
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas unavailable')
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side,
      0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/webp', 0.94))
    if (!blob) throw new Error('Avatar encoding failed')
    return blob
  } finally {
    bitmap.close()
  }
}

export async function uploadAvatar(blob: Blob) {
  const name = crypto.randomUUID() + (blob.type === 'image/webp' ? '.webp' : '.png')
  await uploadObject(name, blob)
  return name
}

export const useImageUpload = () => {
  const config = useRuntimeConfig().public
  const maxKb = Number(config.maxUploadKb) || 500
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

    try {
      if (useCloudinary) return await uploadToCloudinary(safeFile, cloud, preset)

      const preview = await makePreview(safeFile, maxKb * 1024)
      const id = crypto.randomUUID()
      const ext = safeFile.name.match(/\.([a-z0-9]+)$/i)?.[1]?.toLowerCase() || 'jpg'
      const name = preview ? id + '.full.' + ext : id + '.' + ext
      await uploadObject(name, safeFile)
      if (preview) {
        try {
          await uploadObject(id + '.webp', preview)
        } catch {
          console.warn('Не удалось загрузить превью. Карточка покажет полноразмерное изображение.')
        }
      }
      return config.layeroUrl.replace(/\/$/, '') + '/storage/v1/object/public/collection-images/' + name
    } catch (error) {
      console.error('Ошибка загрузки фото:', error)
      return null
    }
  }

  return { uploadImage }
}
