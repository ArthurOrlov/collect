import { normalizeHeicFile } from 'heic-normalize'

const SIDES = [1600, 1280, 1024, 800]
const QUALITIES = [0.86, 0.76, 0.66]

const compressImage = async (file: File, targetBytes: number): Promise<File> => {
  if (!file.type.startsWith('image/') || file.type === 'image/gif' || file.type === 'image/svg+xml') return file
  let bitmap: ImageBitmap | undefined
  try {
    bitmap = await createImageBitmap(file)
    const longest = Math.max(bitmap.width, bitmap.height)
    if (longest <= SIDES[0]! && file.size <= targetBytes && file.type === 'image/webp') return file
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')!
    let best: Blob | null = null

    for (const side of new Set(SIDES.map(size => Math.min(size, longest)))) {
      const scale = Math.min(1, side / longest)
      canvas.width = Math.max(1, Math.round(bitmap.width * scale))
      canvas.height = Math.max(1, Math.round(bitmap.height * scale))
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)

      for (const quality of QUALITIES) {
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', quality))
        if (!blob) continue
        if (!best || blob.size < best.size) best = blob
        if (blob.size <= targetBytes) break
      }
      if (best && best.size <= targetBytes) break
    }

    if (!best || best.size >= file.size) return file
    const ext = best.type === 'image/webp' ? 'webp' : 'png'
    return new File([best], file.name.replace(/\.[^.]+$/, '') + '.' + ext, { type: best.type })
  } catch {
    return file
  } finally {
    bitmap?.close()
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

    try {
      await $fetch('/api/data/storage/v1/object/collection-images/' + fileName, {
        method: 'POST', body: file, timeout: 20000,
        headers: { 'x-lil-collect': '1', 'Content-Type': file.type }
      })
      return config.layeroUrl.replace(/\/$/, '') + '/storage/v1/object/public/collection-images/' + fileName
    } catch (error) {
      console.error(error)
      return null
    }
  }

  return { uploadImage }
}
