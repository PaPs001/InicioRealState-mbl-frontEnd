import { API_URLS, fetchWithAuthRetry } from "@/lib/api/client";

export type PropertyImageDownload = {
  blob: Blob;
  filename: string | null;
};

export type PropertyImageSelector =
  | { imageKey: string; offset?: never }
  | { offset: number; imageKey?: never };

function getDownloadFilename(disposition: string | null): string | null {
  if (!disposition) return null;
  const encoded = disposition.match(/filename\*\s*=\s*UTF-8''([^;]+)/i)?.[1];
  if (encoded) {
    try {
      return decodeURIComponent(encoded.trim().replace(/^"|"$/g, ""));
    } catch {
      // Fall back to the plain filename if the encoded value is malformed.
    }
  }
  return disposition.match(/filename\s*=\s*(?:"([^"]*)"|([^;]*))/i)
    ?.slice(1).find((value) => value !== undefined)?.trim() || null;
}

export async function downloadImages(
  propertyId: string,
  selector: PropertyImageSelector,
  token: string,
  signal?: AbortSignal,
): Promise<PropertyImageDownload> {
  if (!propertyId.trim()) throw new Error("No se indicó una propiedad.");
  const hasImageKey = selector.imageKey !== undefined;
  const hasOffset = selector.offset !== undefined;
  if (hasImageKey === hasOffset) {
    throw new Error("Indica la clave de la imagen o su posición, solo una opción.");
  }
  if (hasImageKey && !selector.imageKey?.trim()) {
    throw new Error("La clave de la imagen no es válida.");
  }
  if (hasOffset && (!Number.isInteger(selector.offset) || selector.offset! < 0)) {
    throw new Error("La posición de la imagen no es válida.");
  }

  const response = await fetchWithAuthRetry(
    API_URLS.CORE,
    "/uploads/properties/images/download",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "image/*",
      },
      body: JSON.stringify({
        propertyId,
        ...(hasImageKey ? { imageKey: selector.imageKey } : { offset: selector.offset }),
      }),
      token,
      signal,
    },
  );

  if (!response.ok) {
    let message = `No se pudo descargar la imagen (${response.status}).`;
    try {
      const data = await response.json();
      const detail = data.message || data.error;
      if (typeof detail === "string" && detail.trim()) message = detail;
    } catch {
      // Keep the HTTP error when the response does not contain JSON.
    }
    throw new Error(message);
  }

  const blob = await response.blob();
  if (blob.size === 0)
    throw new Error("El servidor devolvió una imagen vacía.");
  if (
    blob.type &&
    !/^(image\/|application\/octet-stream(?:;|$))/i.test(blob.type)
  ) {
    throw new Error("El servidor no devolvió un archivo de imagen.");
  }
  return {
    blob,
    filename: getDownloadFilename(response.headers.get("content-disposition")),
  };
}
