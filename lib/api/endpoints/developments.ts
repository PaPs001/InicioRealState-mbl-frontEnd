import { coreApi } from "../client";
import { mapApiDevelopmentToCard } from "@/modules/users/properties/mappers/development.map";
import type { DevelopmentCardMapped } from "@/modules/users/properties/types/Development/development.model";

export type imagesDTO = {
  uri: string;
  key: string;
  name: string;
};

export type shortDevelopmentDTO = {
  locationState: string;
  neighborhoodName: string;
  sellStatus: string;
  rangeRooms: string;
  _id: string;
  notionId: string;
  developmentName: string;
  maxPrice: number | null;
  minPrice: number | null;
  zone: string;
  address: string;
  view: string;
  status: string;
  principalImage: imagesDTO;
};

export type modelInDevelopmentDTO = {
  modelId?: string;
  notionId?: string;
  nameModel?: string;
  minPrice?: number | null;
  maxPrice?: number | null;
  priceModel?: number | null;
  type?: string;
  view?: string;
  status?: string;
  recs?: string;
  baths?: string;
  parkings?: number | null;
  surface?: string;
  includes?: string[];
  principalImage?: imagesDTO;
};

export type fullDevelopmentDTO = shortDevelopmentDTO & {
  developerName: string;
  developmentDescription: string;
  images: imagesDTO[];
  models: modelInDevelopmentDTO[];
  amenities: string[];
};

export type fullModelDTO = {
  _id: string;
  developmentId?: string;
  notionId?: string;
  developmentNotionId?: string;
  nameModel: string;
  price: number | null;
  minPrice: number | null;
  type: string;
  view: string;
  status: string;
  modelDescription?: string;
  recs: string;
  baths: string;
  parkings: number | null;
  surface: string;
  includes: string[];
  principalImage: imagesDTO;
  images: imagesDTO[];
  renders: (imagesDTO & { columnName?: string })[];
};

export async function getDevelopments(
  token: string,
  signal?: AbortSignal,
): Promise<DevelopmentCardMapped[]> {
  const data = await coreApi<shortDevelopmentDTO[]>("/developments/", {
    method: "GET",
    token,
    signal,
  });
  return data.map(mapApiDevelopmentToCard);
}

export function getDevelopmentCount(
  token: string,
  signal?: AbortSignal,
): Promise<number> {
  return coreApi<number>("/developments/count", {
    method: "GET",
    token,
    signal,
  });
}

export function getSelectedDevelopment(
  developmentId: string,
  token: string,
  signal?: AbortSignal,
): Promise<fullDevelopmentDTO> {
  return coreApi<fullDevelopmentDTO>(`/developments/${encodeURIComponent(developmentId)}`, {
    method: "GET",
    token,
    signal,
  });
}

export function getSelectedModel(
  modelId: string,
  token: string,
  signal?: AbortSignal,
): Promise<fullModelDTO | null> {
  return coreApi<fullModelDTO | null>(`/developments/model/${encodeURIComponent(modelId)}`, {
    method: "GET",
    token,
    signal,
  });
}
