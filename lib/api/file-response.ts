import { API_URLS } from "./client";

export function getCoreApiHeaders(
  token: string | null | undefined,
  accept = "application/pdf",
) {
  const headers: Record<string, string> = {
    Accept: accept,
    "Content-Type": "application/json",
  };

  if (API_URLS.CORE.includes("ngrok-free")) {
    headers["ngrok-skip-browser-warning"] = "true";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
}

function sanitizeFilename(filename: string) {
  return filename
    .replace(/[\\/?%*:|"<>]/g, "-")
    .replace(/\s+/g, "_")
    .replace(/_+/g, "_");
}

export function getFilenameFromContentDisposition(
  disposition: string | null,
  fallback: string,
) {
  if (!disposition) return fallback;

  const encodedMatch = disposition.match(/filename\*=UTF-8''([^;]+)/i);
  if (encodedMatch?.[1]) {
    try {
      return sanitizeFilename(
        decodeURIComponent(encodedMatch[1].replace(/^"|"$/g, "")),
      );
    } catch {
      return sanitizeFilename(encodedMatch[1].replace(/^"|"$/g, ""));
    }
  }

  const plainMatch = disposition.match(/filename="?([^";]+)"?/i);
  return sanitizeFilename(plainMatch?.[1] || fallback);
}

export async function getErrorMessage(response: Response) {
  try {
    const data = (await response.clone().json()) as {
      message?: string;
      error?: string;
      details?: string;
    };
    return (
      data.details || data.message || data.error || `Error ${response.status}`
    );
  } catch {
    try {
      const text = await response.text();
      return text || `Error ${response.status}: ${response.statusText}`;
    } catch {
      return `Error ${response.status}: ${response.statusText}`;
    }
  }
}

export function arrayBufferToBase64(buffer: ArrayBuffer) {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = "";

  for (let index = 0; index < bytes.length; index += chunkSize) {
    const chunk = bytes.subarray(index, index + chunkSize);
    binary += String.fromCharCode(...chunk);
  }

  return btoa(binary);
}

