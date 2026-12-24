import * as FileSystem from "expo-file-system/legacy";
import type { SelectedPropertyMapped } from "@/modules/users/properties/types/Property/property.model";
import { getCachedPropertyImage } from "@/modules/users/properties/services/image-cache";
import { getPropertyImageKey } from "@/modules/users/properties/services/property-image-source";

export function selectTemplateImages(property?: SelectedPropertyMapped) {
  const images = [...new Set((property?.images ?? []).map((url) => url.trim()).filter(Boolean))];
  const mainImage = property?.propertyImage?.trim() || images[0] || "";
  return { mainImage, galleryImages: images.filter((url) => url !== mainImage).slice(0, 3) };
}

export async function resolveTemplateImages(
  property: SelectedPropertyMapped | undefined,
  token?: string | null,
): Promise<Record<string, string>> {
  const { mainImage, galleryImages } = selectTemplateImages(property);
  const urls = [...new Set([mainImage, ...galleryImages].filter(Boolean))];
  const entries = await Promise.all(urls.map(async (url) => {
    // Public URLs work directly. Protected uploads must use the gallery's auth flow.
    if (!getPropertyImageKey(url)) return [url, url];
    const local = await getCachedPropertyImage(url, token);
    const base64 = await FileSystem.readAsStringAsync(local, {
      encoding: FileSystem.EncodingType.Base64,
    });
    const metadata = property?.downloadableImages?.find((image) => image.previewUri === url);
    const contentType = metadata?.contentType?.split(";")[0].trim();
    const mime = base64.startsWith("iVBOR") ? "image/png"
      : base64.startsWith("/9j/") ? "image/jpeg"
      : base64.startsWith("R0lGOD") ? "image/gif"
      : base64.startsWith("UklGR") ? "image/webp"
      : contentType?.startsWith("image/") ? contentType : "image/jpeg";
    return [url, `data:${mime};base64,${base64}`];
  }));
  return Object.fromEntries(entries);
}
