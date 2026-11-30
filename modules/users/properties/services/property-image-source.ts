import { API_URLS } from '@/lib/api/client'

type ImageSource = { key?: string; url?: string | null }

const uploadPrefix = () => `${API_URLS.CORE}/uploads/file?key=`

// Stable identifiers let the gallery render before any image is downloaded.
export function getPropertyImageUri(image: ImageSource): string | undefined {
  return image.key ? `${uploadPrefix()}${encodeURIComponent(image.key)}` : image.url?.trim() || undefined
}

export function getPropertyImageKey(uri: string): string | null {
  if (!uri.startsWith(uploadPrefix())) return null
  return decodeURIComponent(uri.slice(uploadPrefix().length))
}
