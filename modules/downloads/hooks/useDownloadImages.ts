import { useCallback, useContext, useSyncExternalStore } from "react";
import { Alert } from "react-native";
import { useSessionDomain } from "@/contexts/auth/use-session-domain";
import { PropertyImageDownloadQueueContext } from "../contexts/PropertyImageDownloadQueueContext";
import type { PropertyDownloadImage } from "../types";
export {
  PROPERTY_IMAGES_ALBUM,
  type PropertyPhotoPermission,
} from "../services/property-image-download-queue";

export function useDownloadImages(propertyId: string | undefined) {
  const { isCoordinator, isAgent } = useSessionDomain();
  const queue = useContext(PropertyImageDownloadQueueContext);
  if (!queue)
    throw new Error("useDownloadImages requires PropertyImageDownloadProvider");
  const getSnapshot = useCallback(
    () => queue.getSnapshot(propertyId),
    [queue, propertyId],
  );
  const snapshot = useSyncExternalStore(
    queue.subscribe,
    getSnapshot,
    getSnapshot,
  );
  const downloadAllImages = useCallback(
    async (
      images: readonly PropertyDownloadImage[],
      selectedKeys?: readonly string[],
    ) => {
      if (!isCoordinator && !isAgent) {
        Alert.alert(
          "Descarga no disponible",
          "Necesitas el rol de coordinador o agente para descargar las imágenes. Pide los permisos necesarios para continuar.",
        );
        return;
      }
      queue.enqueue(propertyId, images, selectedKeys);
    },
    [queue, propertyId, isCoordinator, isAgent],
  );
  const cancelDownload = useCallback(
    () => queue.cancel(propertyId),
    [queue, propertyId],
  );
  const confirmPermissionExplanation = useCallback(
    () => queue.confirmPermission(propertyId),
    [queue, propertyId],
  );
  return {
    ...snapshot,
    downloadAllImages,
    cancelDownload,
    confirmPermissionExplanation,
  };
}
