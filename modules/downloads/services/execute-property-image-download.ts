import { Platform } from "react-native";
import * as FileSystem from "expo-file-system/legacy";
import * as MediaLibrary from "expo-media-library/legacy";
import { downloadImages } from "../api/property-images";
import type { PropertyDownloadImage } from "../types";
import {
  EMPTY_PROGRESS,
  PROPERTY_IMAGES_ALBUM,
  type DownloadExecutor,
  type DownloadProgress,
  type FailedImage,
} from "./property-image-download-queue";

const IMAGE_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
  heic: "image/heic",
  heif: "image/heif",
};

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () =>
      reject(new Error("No se pudo leer la imagen descargada."));
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== "string" || !result.includes(",")) {
        reject(new Error("No se pudo procesar la imagen descargada."));
        return;
      }
      resolve(result.slice(result.indexOf(",") + 1));
    };
    reader.readAsDataURL(blob);
  });
}

function sanitizeFilename(value: string) {
  return value
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9._-]+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^[._-]+|[._-]+$/g, "");
}

function getImageFilename(
  propertyId: string,
  offset: number,
  image: PropertyDownloadImage,
  responseFilename: string | null,
  contentType: string,
) {
  const type = contentType.split(";", 1)[0].trim().toLowerCase();
  const extension =
    Object.keys(IMAGE_TYPES).find((key) => IMAGE_TYPES[key] === type) || "bin";
  const fallback = `Propiedad_${propertyId}_imagen_${offset + 1}.${extension}`;
  const name =
    responseFilename ||
    image.originalName ||
    image.key?.split("/").pop() ||
    fallback;
  const filename = sanitizeFilename(name) || sanitizeFilename(fallback);
  const filenameExtension = filename.split(".").pop()?.toLowerCase() || "";
  if (IMAGE_TYPES[filenameExtension]) {
    return `${filename.slice(0, filename.lastIndexOf("."))}.${filenameExtension}`;
  }
  return extension === "bin" ? filename : `${filename}.${extension}`;
}

function uniqueFilename(filename: string, used: Set<string>) {
  const dot = filename.lastIndexOf(".");
  const base = dot > 0 ? filename.slice(0, dot) : filename;
  const extension = dot > 0 ? filename.slice(dot) : "";
  let result = filename;
  let suffix = 2;
  while (used.has(result.toLowerCase()))
    result = `${base}_${suffix++}${extension}`;
  used.add(result.toLowerCase());
  return result;
}

async function saveImage(
  blob: Blob,
  filename: string,
  directory: string | null,
  shouldStop: () => boolean,
  album: MediaLibrary.Album | null,
  useAlbum: boolean,
) {
  if (Platform.OS === "web") {
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    try {
      link.href = objectUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
    } finally {
      link.remove();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
    }
    return null;
  }

  if (!directory)
    throw new Error("No se pudo preparar la imagen para guardar.");
  const uri = `${directory}${filename}`;
  try {
    const base64 = await blobToBase64(blob);
    if (shouldStop()) throw new Error("Descarga cancelada.");
    await FileSystem.writeAsStringAsync(uri, base64, {
      encoding: FileSystem.EncodingType.Base64,
    });
    if (shouldStop()) throw new Error("Descarga cancelada.");
    if (!useAlbum) {
      await MediaLibrary.saveToLibraryAsync(uri);
    } else if (album) {
      await MediaLibrary.createAssetAsync(uri, album);
    } else {
      album = await MediaLibrary.createAlbumAsync(
        PROPERTY_IMAGES_ALBUM,
        undefined,
        false,
        uri,
      );
    }
    return album;
  } finally {
    await FileSystem.deleteAsync(uri, { idempotent: true }).catch(() => {});
  }
}

export const executePropertyImageDownload: DownloadExecutor = async (
  job,
  authToken,
  report,
  explainPermission,
) => {
  const { propertyId, items } = job;
  const shouldStop = () => job.controller.signal.aborted;
  let progress = { ...EMPTY_PROGRESS };
  const setProgress = (
    next: DownloadProgress | ((previous: DownloadProgress) => DownloadProgress),
  ) => {
    progress = typeof next === "function" ? next(progress) : next;
    report({ progress });
  };
  const setError = (error: string | null) => report({ error });
  const setFailedImages = (failedImages: FailedImage[]) =>
    report({ failedImages });
  let saved = 0;
  const failed: FailedImage[] = [];
  const usedNames = new Set<string>();
  let processed = 0;

  setError(null);
  setFailedImages([]);
  setProgress({
    ...EMPTY_PROGRESS,
    total: items.length,
    status: "preparing",
  });

  let directory: string | null = null;
  let album: MediaLibrary.Album | null = null;
  let useAlbum = false;
  try {
    if (Platform.OS !== "web") {
      let permissions = await MediaLibrary.getPermissionsAsync(false, [
        "photo",
      ]);
      if (shouldStop()) return;
      if (!permissions.granted && permissions.canAskAgain) {
        const accepted = await explainPermission("photos");
        if (!accepted || shouldStop()) return;
        permissions = await MediaLibrary.requestPermissionsAsync(false, [
          "photo",
        ]);
      }
      if (shouldStop()) return;
      useAlbum =
        permissions.granted &&
        (permissions.accessPrivileges === "all" ||
          permissions.accessPrivileges === undefined);
      if (useAlbum) {
        album = await MediaLibrary.getAlbumAsync(PROPERTY_IMAGES_ALBUM);
      } else {
        let savePermission = await MediaLibrary.getPermissionsAsync(true, [
          "photo",
        ]);
        if (shouldStop()) return;
        if (!savePermission.granted && savePermission.canAskAgain) {
          const accepted = await explainPermission("save");
          if (!accepted || shouldStop()) return;
          savePermission = await MediaLibrary.requestPermissionsAsync(true, [
            "photo",
          ]);
        }
        if (shouldStop()) return;
        if (!savePermission.granted) {
          throw new Error(
            savePermission.canAskAgain
              ? "Permite guardar fotos para descargar las imágenes en tu galería."
              : "Activa el permiso para guardar fotos en los ajustes de la aplicación.",
          );
        }
      }
      if (shouldStop()) return;
      setProgress((previous) => ({
        ...previous,
        destination: useAlbum ? "album" : "gallery",
      }));
      if (!FileSystem.cacheDirectory)
        throw new Error(
          "No hay espacio temporal disponible para guardar las imágenes.",
        );
      directory = `${FileSystem.cacheDirectory}property-images-${Date.now()}-${Math.random().toString(36).slice(2)}/`;
      await FileSystem.makeDirectoryAsync(directory, {
        intermediates: true,
      });
    }

    for (let index = 0; index < items.length; index++) {
      if (shouldStop()) break;
      setProgress({
        total: items.length,
        processed,
        saved,
        failed: failed.length,
        current: index + 1,
        status: "downloading",
        destination: useAlbum ? "album" : "gallery",
      });
      const { image, offset } = items[index];
      let filename = getImageFilename(
        propertyId,
        offset,
        image,
        null,
        image.contentType || "",
      );
      try {
        const result = await downloadImages(
          propertyId,
          job.selected ? { imageKey: image.key } : { offset },
          authToken,
          job.controller.signal,
        );
        if (shouldStop()) break;
        const type = result.blob.type.split(";", 1)[0].trim().toLowerCase();
        filename = uniqueFilename(
          getImageFilename(
            propertyId,
            offset,
            image,
            result.filename,
            type.startsWith("image/") ? type : image.contentType || type,
          ),
          usedNames,
        );
        album = await saveImage(
          result.blob,
          filename,
          directory,
          shouldStop,
          album,
          useAlbum,
        );
        saved++;
      } catch (cause) {
        if (shouldStop()) break;
        const message =
          cause instanceof Error
            ? cause.message
            : "No se pudo descargar la imagen.";
        failed.push({ offset, filename, message });
        setFailedImages([...failed]);
      }
      processed++;
      setProgress((previous) => ({
        ...previous,
        processed,
        saved,
        failed: failed.length,
      }));
    }
    if (!shouldStop() && failed.length) {
      setError(
        `${failed.length} de ${items.length} imágenes no se pudieron guardar. Las demás se conservaron.`,
      );
    }
  } catch (cause) {
    if (!shouldStop()) {
      setError(
        cause instanceof Error
          ? cause.message
          : "No se pudieron descargar las imágenes.",
      );
    }
  } finally {
    if (directory)
      await FileSystem.deleteAsync(directory, { idempotent: true }).catch(
        () => {},
      );
    setProgress((previous) => ({
      ...previous,
      processed,
      saved,
      failed: failed.length,
      status: shouldStop() ? "cancelled" : "completed",
    }));
  }
};
