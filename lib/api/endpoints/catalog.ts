import { API_URLS, coreApi, fetchWithAuthRetry } from "../client";
import type {
  CatalogFilterResponse,
  PropertyMarkerResponse,
} from "@/modules/users/properties/types/Property/property.response";
import type { CatalogPropertyPage } from "@/modules/users/properties/types/Property/property.model";
import { mapApiPropertyToCard } from "@/modules/users/properties/mappers/catalog.map";

export async function getMapProperties(
  params: URLSearchParams,
  propertyFilters: MapFilters = {},
  token?: string,
  signal?: AbortSignal,
): Promise<PropertyMarkerResponse[]> {
  try {
    const query = new URLSearchParams(params.toString());

    Object.entries(propertyFilters).forEach(([key, value]) => {
      if (value !== undefined && value !== "") {
        query.set(key, String(value));
      }
    });
    const path = `/users/properties/bounds?${query.toString()}`;

    const data = await coreApi<PropertyMarkerResponse[]>(path, {
      method: "GET",
      token,
      signal,
    });
    return data;
  } catch (error) {
    throw error;
  }
}

export type TypesOfProperties = {
  rent: number;
  sale: number;
};

type PropertiesCountResponse = {
  renta: number;
  venta: number;
};

export async function getPropertiesCount(
  token?: string,
): Promise<TypesOfProperties> {
  const data = await coreApi<PropertiesCountResponse>(
    "/users/properties/counts",
    {
      method: "GET",
      token,
    },
  );
  return {
    rent: data.renta,
    sale: data.venta,
  };
}

export type Orders =
  | "asc"
  | "desc"
  | "rent_under_10"
  | "rent_under_20"
  | "rent_over_20";

export interface Filters {
  zone?: string;
  list?: string;
  equiped?: string;
  bedrooms?: number;
  bathRooms?: number;
  parkings?: number;
  limit?: number;
  order?: Orders;
  cursor?: string;
}

export interface MapFilters extends Filters {
  bathrooms?: number;
  bedrooms?: number;
  parkings?: number;
}

export async function getFiltersProperties(
  propertyFilters: Filters,
  token?: string,
  signal?: AbortSignal,
): Promise<CatalogPropertyPage> {
  try {
    const params = new URLSearchParams();
    const filters = {
      ...propertyFilters,
      limit: propertyFilters.limit ?? 10,
    };

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== "") {
        params.append(key, String(value));
      }
    });

    const path = `/users/filter/properties?${params.toString()}`;
    const data = await coreApi<CatalogFilterResponse>(path, {
      token,
      signal,
    });

    if (!Array.isArray(data.properties))
      throw new Error("Filtered properties response must be an array");
    const properties = data.properties.map(mapApiPropertyToCard);
    const cursor = data.nextCursor;
    const haveOtherPage = data.haveOtherPage;
    return { properties, cursor, haveOtherPage, limit: data.limit };
  } catch (error) {
    throw error;
  }
}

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
