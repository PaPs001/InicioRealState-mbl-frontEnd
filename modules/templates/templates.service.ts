import * as FileSystem from "expo-file-system/legacy";
import { API_URLS, coreApi, fetchWithAuthRetry } from "@/lib/api/client";
import {
  arrayBufferToBase64,
  getCoreApiHeaders,
  getErrorMessage,
  getFilenameFromContentDisposition,
} from "@/lib/api/file-response";
import type { GeneratedTemplateImage, templateList } from "./templates.types";

export async function listAvailable(
  propertyId: string,
  token: string,
  signal?: AbortSignal,
): Promise<templateList[]> {
  const query = new URLSearchParams({ propertyId: propertyId.trim() });
  const response = await coreApi<{ templates: templateList[] }>(
    `/flyer-templates/templates/available?${query.toString()}`,
    {
      method: "GET",
      token,
      signal,
    },
  );

  return response.templates;
}

const PROPERTY_IMAGE = "/flyer-templates/generate-image";

export async function createPropertyImageToSend(
  token: string | undefined | null,
  propertyId: string,
  userPhone: string,
  templateId: string,
): Promise<GeneratedTemplateImage> {
  if (!userPhone.trim()) {
    throw new Error("Agrega un teléfono a tu perfil para generar el flyer.");
  }

  const response = await fetchWithAuthRetry(API_URLS.CORE, PROPERTY_IMAGE, {
    method: "POST",
    headers: getCoreApiHeaders(token, "image/jpeg"),
    token,
    body: JSON.stringify({
      propertyId,
      userPhone: userPhone.trim(),
      templateId,
    }),
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  const arrayBuffer = await response.arrayBuffer();
  const contentType = response.headers.get("content-type") || "image/jpeg";

  const extension = "jpg";

  const fileName = getFilenameFromContentDisposition(
    response.headers.get("content-disposition"),
    `Propiedad_${propertyId}.${extension}`,
  );

  const localUri = `${FileSystem.documentDirectory}${fileName}`;

  await FileSystem.writeAsStringAsync(
    localUri,
    arrayBufferToBase64(arrayBuffer),
    {
      encoding: FileSystem.EncodingType.Base64,
    },
  );

  return {
    filename: fileName,
    byteLength: arrayBuffer.byteLength,
    contentType,
    localUri,
  };
}
