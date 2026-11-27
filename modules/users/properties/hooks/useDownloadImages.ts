import { useCallback, useEffect, useRef, useState } from "react";
import { Platform } from "react-native";
import * as FileSystem from "expo-file-system/legacy";
import useSessionDomain from "@/contexts/auth/use-session-domain";
import { downloadImages } from "@/lib/api/endpoints/catalog";
import type { PropertyDownloadImage } from "../types/Property/property.model";

type DownloadedImage = { filename: string; uri: string | null };
type FailedImage = { offset: number; filename: string; message: string };
type DownloadStatus =
  | "idle"
  | "selecting"
  | "downloading"
  | "cancelling"
  | "completed"
  | "cancelled";
type DownloadProgress = {
  total: number;
  processed: number;
  saved: number;
  failed: number;
  current: number;
  status: DownloadStatus;
};
type DownloadRun = { controller: AbortController; cancelled: boolean };
const EMPTY_PROGRESS: DownloadProgress = {
  total: 0,
  processed: 0,
  saved: 0,
  failed: 0,
  current: 0,
  status: "idle",
};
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
    .replace(/[\\/\u0000-\u001f\u007f:*?"<>|]/g, "_")
    .trim()
    .replace(/[. ]+$/, "");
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
  return sanitizeFilename(name) || sanitizeFilename(fallback);
}

function uniqueFilename(filename: string, used: Set<string>) {
  const dot = filename.lastIndexOf(".");
  const base = dot > 0 ? filename.slice(0, dot) : filename;
  const extension = dot > 0 ? filename.slice(dot) : "";
  let result = filename;
  let suffix = 2;
  while (used.has(result.toLowerCase()))
    result = `${base} (${suffix++})${extension}`;
  used.add(result.toLowerCase());
  return result;
}

async function saveImage(
  blob: Blob,
  filename: string,
  mimeType: string,
  directory: string | null,
  shouldStop: () => boolean,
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

  const base64 = await blobToBase64(blob);
  if (shouldStop()) throw new Error("Descarga cancelada.");
  if (Platform.OS === "android") {
    const uri = await FileSystem.StorageAccessFramework.createFileAsync(
      directory!,
      filename,
      mimeType,
    );
    try {
      await FileSystem.StorageAccessFramework.writeAsStringAsync(uri, base64, {
        encoding: FileSystem.EncodingType.Base64,
      });
    } catch (cause) {
      await FileSystem.StorageAccessFramework.deleteAsync(uri, {
        idempotent: true,
      }).catch(() => undefined);
      throw cause;
    }
    return uri;
  }

  const uri = `${directory}${filename}`;
  try {
    await FileSystem.writeAsStringAsync(uri, base64, {
      encoding: FileSystem.EncodingType.Base64,
    });
  } catch (cause) {
    await FileSystem.deleteAsync(uri, { idempotent: true }).catch(
      () => undefined,
    );
    throw cause;
  }
  return uri;
}

export function useDownloadImages(propertyId: string | undefined) {
  const { authToken } = useSessionDomain();
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [downloadedImages, setDownloadedImages] = useState<DownloadedImage[]>(
    [],
  );
  const [failedImages, setFailedImages] = useState<FailedImage[]>([]);
  const [progress, setProgress] = useState<DownloadProgress>(EMPTY_PROGRESS);
  const activeRun = useRef<DownloadRun | null>(null);

  useEffect(() => {
    setIsDownloading(false);
    setError(null);
    setDownloadedImages([]);
    setFailedImages([]);
    setProgress(EMPTY_PROGRESS);
    return () => {
      activeRun.current?.controller.abort();
      activeRun.current = null;
    };
  }, [propertyId, authToken]);

  const cancelDownload = useCallback(() => {
    const run = activeRun.current;
    if (!run) return;
    run.cancelled = true;
    run.controller.abort();
    setProgress((previous) => ({ ...previous, status: "cancelling" }));
  }, []);

  const downloadAllImages = useCallback(
    async (images: readonly PropertyDownloadImage[]) => {
      if (activeRun.current) return;
      if (!propertyId || !authToken || images.length === 0) {
        setError(
          !propertyId
            ? "No se indicó una propiedad."
            : !authToken
              ? "Inicia sesión para descargar las imágenes."
              : "Esta propiedad no tiene imágenes para descargar.",
        );
        return;
      }

      const run: DownloadRun = {
        controller: new AbortController(),
        cancelled: false,
      };
      activeRun.current = run;
      const isActive = () => activeRun.current === run;
      const shouldStop = () => !isActive() || run.cancelled;
      const saved: DownloadedImage[] = [];
      const failed: FailedImage[] = [];
      const items = [...images];
      const usedNames = new Set<string>();
      let processed = 0;
      setIsDownloading(true);
      setError(null);
      setDownloadedImages([]);
      setFailedImages([]);
      setProgress({
        ...EMPTY_PROGRESS,
        total: items.length,
        status: "selecting",
      });

      try {
        let directory: string | null = null;
        if (Platform.OS === "android") {
          const permissions =
            await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
          if (!permissions.granted) run.cancelled = true;
          if (shouldStop()) return;
          if (permissions.granted) directory = permissions.directoryUri;
        } else if (Platform.OS !== "web") {
          if (!FileSystem.documentDirectory)
            throw new Error(
              "No hay una carpeta disponible para guardar las imágenes.",
            );
          directory = `${FileSystem.documentDirectory}property-images-${Date.now()}/`;
          await FileSystem.makeDirectoryAsync(directory, {
            intermediates: true,
          });
        }

        for (let offset = 0; offset < items.length; offset++) {
          if (shouldStop()) break;
          setProgress({
            total: items.length,
            processed,
            saved: saved.length,
            failed: failed.length,
            current: offset + 1,
            status: "downloading",
          });
          const image = items[offset];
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
              undefined,
              offset,
              authToken,
              run.controller.signal,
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
            const extension = filename.split(".").pop()?.toLowerCase() || "";
            const mimeType = type.startsWith("image/")
              ? type
              : image.contentType ||
                IMAGE_TYPES[extension] ||
                "application/octet-stream";
            const uri = await saveImage(
              result.blob,
              filename,
              mimeType,
              directory,
              shouldStop,
            );
            saved.push({ filename, uri });
            if (isActive()) setDownloadedImages([...saved]);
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
          if (isActive())
            setProgress((previous) => ({
              ...previous,
              processed,
              saved: saved.length,
              failed: failed.length,
            }));
        }
        if (isActive() && failed.length) {
          setError(
            `${failed.length} de ${items.length} imágenes no se pudieron guardar. Las demás se conservaron.`,
          );
        }
      } catch (cause) {
        if (isActive() && !run.cancelled) {
          setError(
            cause instanceof Error
              ? cause.message
              : "No se pudieron descargar las imágenes.",
          );
        }
      } finally {
        if (isActive()) {
          setProgress((previous) => ({
            ...previous,
            processed,
            saved: saved.length,
            failed: failed.length,
            status: run.cancelled ? "cancelled" : "completed",
          }));
          activeRun.current = null;
          setIsDownloading(false);
        }
      }
    },
    [propertyId, authToken],
  );

  return {
    downloadAllImages,
    cancelDownload,
    isDownloading,
    error,
    downloadedImages,
    failedImages,
    progress,
  };
}
