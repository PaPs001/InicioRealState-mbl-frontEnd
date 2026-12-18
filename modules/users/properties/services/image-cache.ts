import * as FileSystem from "expo-file-system/legacy";
import { Platform } from "react-native";
import { cacheUploadedFile } from "@/lib/services/files/uploaded-file-cache";
import { getPropertyImageKey } from "./property-image-source";
import { ImageRequestQueue } from "./image-request-queue";

const requests = new ImageRequestQueue(3);
const MAX_BYTES = 100 * 1024 * 1024;
const MAX_AGE_SECONDS = 7 * 24 * 60 * 60;
let maintenance = Promise.resolve();

function getUrlCacheFilename(url: string) {
  // Include the host, path and query without exceeding filesystem filename limits.
  let first = 0x811c9dc5;
  let second = 0x811c9dc5 ^ url.length;
  for (let index = 0; index < url.length; index++) {
    const code = url.charCodeAt(index);
    first = Math.imul(first ^ code, 0x01000193);
    second = Math.imul(second ^ code, 0x85ebca6b);
  }
  const hash = [first, second]
    .map((value) => (value >>> 0).toString(16).padStart(8, "0"))
    .join("");
    
  const extension =
    url.split(/[?#]/)[0].match(/\.(?:jpe?g|png|webp|gif|heic|avif)$/i)?.[0] ||
    ".img";
  return `url-${hash}${extension}`;
}

async function downloadImage(url: string) {
  if (Platform.OS === "web" || !FileSystem.cacheDirectory) return url;
  if (!/^https?:\/\//i.test(url)) return url;
  const directory = `${FileSystem.cacheDirectory}property-images/`;
  await FileSystem.makeDirectoryAsync(directory, { intermediates: true });
  const filename = getUrlCacheFilename(url);
  const destination = `${directory}${filename}`;
  const existing = await FileSystem.getInfoAsync(destination);
  if (
    existing.exists &&
    Date.now() / 1000 - existing.modificationTime < MAX_AGE_SECONDS
  )
    return destination;
  await FileSystem.deleteAsync(destination, { idempotent: true });
  const temporary = `${destination}.download`;
  try {
    const result = await FileSystem.downloadAsync(url, temporary);
    if (result.status !== 200)
      throw new Error(`Image download: ${result.status}`);
    await FileSystem.moveAsync({ from: temporary, to: destination });
  } finally {
    await FileSystem.deleteAsync(temporary, { idempotent: true }).catch(
      () => undefined,
    );
  }
  maintenance = maintenance
    .then(async () => {
      const names = await FileSystem.readDirectoryAsync(directory);
      const files = await Promise.all(
        names
          .filter((name) => !name.endsWith(".download"))
          .map(async (name) => {
            const uri = `${directory}${name}`;
            const info = await FileSystem.getInfoAsync(uri);
            return info.exists
              ? { uri, size: info.size, time: info.modificationTime }
              : null;
          }),
      );
      const sorted = files
        .filter((file) => file !== null)
        .sort((a, b) => b.time - a.time);
      let total = 0;
      for (const file of sorted) {
        total += file.size;
        if (
          total > MAX_BYTES ||
          Date.now() / 1000 - file.time > MAX_AGE_SECONDS
        ) {
          await FileSystem.deleteAsync(file.uri, { idempotent: true });
        }
      }
    })
    .catch(() => undefined);
  return destination;
}

export function getCachedPropertyImage(url: string, token?: string | null) {
  const key = getPropertyImageKey(url);
  return requests.load(key ? `${token}:${url}` : url, async () => {
    if (key) {
      if (!token) throw new Error("Inicia sesión para cargar la imagen.");
      return cacheUploadedFile({
        storageKey: key,
        token,
        namespace: "property-images",
      });
    }
    return downloadImage(url);
  });
}
