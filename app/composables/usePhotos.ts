export interface PhotoDraft {
  src: string
  file?: File
  title: string
  uploaded?: string
}

export function photoUrls(record?: { image_url: string | null; extra_images?: string[] } | null) {
  return [record?.image_url, ...(record?.extra_images ?? [])].filter((url): url is string => !!url)
}

export function usePhotos(record?: Parameters<typeof photoUrls>[0]) {
  const photos = ref<PhotoDraft[]>(photoUrls(record).map(src => ({ src, title: '' })))
  const { uploadImage } = useImageUpload()
  const progress = ref('')
  onBeforeUnmount(() => {
    for (const p of photos.value) if (p.file) URL.revokeObjectURL(p.src)
  })

  async function upload() {
    const urls: string[] = []
    try {
      for (const p of photos.value) {
        if (p.file && !p.uploaded) {
          progress.value = `Загрузка фото ${urls.length + 1} из ${photos.value.length}…`
          const url = await uploadImage(p.file)
          if (!url) throw new Error('Не удалось загрузить фото «' + p.file.name + '». Повторите попытку.')
          p.uploaded = url
        }
        urls.push(p.uploaded || p.src)
      }
      return urls
    } finally {
      progress.value = ''
    }
  }
  return { photos, upload, progress }
}
