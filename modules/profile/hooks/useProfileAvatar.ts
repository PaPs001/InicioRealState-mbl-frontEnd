import { useEffect, useState } from 'react'

import { useSessionDomain } from '@/contexts/auth/use-session-domain'
import { getCachedProfilePhoto, loadProfilePhoto, subscribeProfilePhotos } from "@/modules/profile/services/profile-photo-cache";

export function useProfileAvatar() {
  const { authToken, currentUser } = useSessionDomain()
  const userId = currentUser?.id ?? ''
  const [profileAvatarUri, setProfileAvatarUri] = useState<string | null>(null)

  useEffect(() => {
    const syncPhoto = () => setProfileAvatarUri(authToken ? getCachedProfilePhoto(userId) : null)
    const unsubscribe = subscribeProfilePhotos(syncPhoto)
    syncPhoto()
    if (userId && authToken) {
      void loadProfilePhoto(userId, authToken).catch(error => {
        console.warn('No se pudo cargar la foto de perfil:', error)
      })
    }
    return unsubscribe
  }, [authToken, userId])

  return { profileAvatarUri, setProfileAvatarUri }
}
