import { useEffect, useSyncExternalStore } from "react";
import { useSessionDomain } from "@/contexts/auth/use-session-domain";
import { getCachedProfilePhoto, loadProvidedProfilePhoto, subscribeProfilePhotos } from "@/modules/profile/services/profile-photo-cache";
import type { UsersInformationResponse } from "../types/leads.response";

export function useAdvisorProfilePhoto(user: UsersInformationResponse) {
  const { authToken } = useSessionDomain();
  const userId = user._id;
  const key = user.files?.profilephoto?.key?.trim();
  const url = user.files?.profilephoto?.url?.trim() || "";
  const photoUri = useSyncExternalStore(
    subscribeProfilePhotos,
    () => authToken && key ? getCachedProfilePhoto(userId, { key, url }) : null,
    () => null,
  );

  useEffect(() => {
    if (!authToken || !userId || !key) return;
    void loadProvidedProfilePhoto(userId, { key, url }, authToken).catch(() => {
      // Keep the advisor's initials when the photo cannot be loaded.
    });
  }, [authToken, userId, key, url]);

  return photoUri;
}
