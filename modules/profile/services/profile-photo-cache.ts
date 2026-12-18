import { API_URLS, fetchWithAuthRetry } from '@/lib/api/client'
import { getUploadedProfileImage, type UploadProfileImageResponse } from '@/lib/api/endpoints/auth'

// Data URIs keep image bytes in this process instead of the filesystem.
const photos = new Map<string, string | null>()
const pending = new Map<string, Promise<string | null>>()
const listeners = new Set<() => void>()

export function subscribeProfilePhotos(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

function getPhotoCacheKey(userId: string, photo?: UploadProfileImageResponse) {
  return photo ? JSON.stringify([userId, photo.key || photo.storageKey || photo.url]) : userId
}

export function getCachedProfilePhoto(userId: string, photo?: UploadProfileImageResponse) {
  return photos.get(getPhotoCacheKey(userId, photo)) ?? null
}

export function clearProfilePhotoCache() {
  photos.clear()
  pending.clear()
  listeners.forEach(listener => listener())
}

async function downloadPhoto(photo: UploadProfileImageResponse, token: string) {
  const key = photo.key || photo.storageKey
  const response = key
    ? await fetchWithAuthRetry(API_URLS.CORE, `/uploads/file?key=${encodeURIComponent(key)}`, {
        token,
        headers: { Accept: 'image/*', 'Cache-Control': 'no-cache' },
        cache: 'no-store',
      })
    : await fetch(photo.url, { cache: 'no-store' })
  if (!response.ok) throw new Error(`No se pudo descargar la foto de perfil (${response.status}).`)

  const bytes = new Uint8Array(await response.arrayBuffer())
  let binary = ''
  for (let index = 0; index < bytes.length; index += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(index, index + 0x8000))
  }
  const contentType = response.headers.get('content-type')?.split(';')[0]
    || photo.contentType || 'image/jpeg'
  return `data:${contentType};base64,${btoa(binary)}`
}

function requestPhoto(userId: string, load: () => Promise<string | null>) {
  const request = load().then(uri => {
    // Logout or a newer upload can supersede an in-flight request.
    if (pending.get(userId) === request) {
      photos.set(userId, uri)
      listeners.forEach(listener => listener())
    }
    return uri
  }).finally(() => {
    if (pending.get(userId) === request) pending.delete(userId)
  })
  pending.set(userId, request)
  return request
}

export function loadProfilePhoto(userId: string, token: string) {
  if (photos.has(userId)) return Promise.resolve(photos.get(userId) ?? null)
  const request = pending.get(userId)
  if (request) return request
  return requestPhoto(userId, async () => {
    const photo = await getUploadedProfileImage(token)
    return photo ? downloadPhoto(photo, token) : null
  })
}

// Use file metadata already returned by the advisors list, without fetching /uploads/.
export function loadProvidedProfilePhoto(userId: string, photo: UploadProfileImageResponse, token: string) {
  const cacheKey = getPhotoCacheKey(userId, photo)
  if (photos.has(cacheKey)) return Promise.resolve(photos.get(cacheKey) ?? null)
  const request = pending.get(cacheKey)
  if (request) return request
  return requestPhoto(cacheKey, () => downloadPhoto(photo, token))
}

export function updateProfilePhotoCache(userId: string, photo: UploadProfileImageResponse, token: string) {
  return requestPhoto(userId, () => downloadPhoto(photo, token))
}
