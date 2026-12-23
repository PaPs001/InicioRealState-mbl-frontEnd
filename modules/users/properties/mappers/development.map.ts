import type {
  fullDevelopmentDTO,
  fullModelDTO,
  imagesDTO,
  modelInDevelopmentDTO,
  shortDevelopmentDTO,
} from "@/lib/api/endpoints/developments";
import type {
  DevelopmentCardMapped,
  DevelopmentContext,
  DevelopmentImage,
  DevelopmentModel,
  SelectedDevelopmentMapped,
  SelectedDevelopmentModel,
} from "../types/Development/development.model";
import { formattedBed, formatText, parseCount } from "@/modules/users/properties/utils/property-catalog";

const text = (value: unknown): string =>
  typeof value === "string" ? value : "";
const number = (value: unknown): number | null =>
  typeof value === "number" && Number.isFinite(value) ? value : null;
const texts = (value: unknown): string[] =>
  Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];

function priceMXN(data: number | undefined | null): string {
  if (data == null || !Number.isFinite(data)) return "";
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  }).format(data);
}

function mapDevelopmentContext(
  item: Partial<DevelopmentContext>,
): DevelopmentContext {
  return {
    locationState: text(item.locationState),
    neighborhoodName: text(item.neighborhoodName),
    sellStatus: text(item.sellStatus),
    rangeRooms: text(item.rangeRooms),
  };
}

function mapBaseDevelopment(
  item: Partial<shortDevelopmentDTO>,
): DevelopmentCardMapped {
  return {
    ...mapDevelopmentContext(item),
    _id: text(item._id),
    notionId: text(item.notionId),
    name: text(item.developmentName),
    minPrice: priceMXN(item.minPrice),
    maxPrice: priceMXN(item.maxPrice),
    zone: formatText(item.zone),
    location: formatText(item.address),
    view: formatText(item.view),
    status: formatText(item.status),
    image: text(item.principalImage?.uri),
  };
}

export function mapApiDevelopmentToCard(
  item: shortDevelopmentDTO,
): DevelopmentCardMapped {
  return mapBaseDevelopment(item);
}

function mapImages(images?: imagesDTO[] | null): DevelopmentImage[] {
  if (!Array.isArray(images)) return [];
  return images.flatMap((image) => {
    const url = text(image?.uri);
    return url.trim() ? [{ label: text(image?.name), url }] : [];
  });
}
function mapBaseModel(model: modelInDevelopmentDTO): DevelopmentModel {
  const recs = formattedBed(model.recs);

  return {
    id: text(model?.modelId),
    name: text(model?.nameModel),
    minPrice: number(model?.minPrice),
    maxPrice: number(model?.maxPrice),
    price: number(model?.priceModel),
    type: text(model?.type),
    view: text(model?.view),
    status: text(model?.status),
    rec: recs.bedrooms,
    flex: recs.flex,
    roof: recs.roof,
    bath: parseCount(model?.baths),
    parking: number(model?.parkings),
    area: text(model?.surface),
    has: texts(model?.includes),
    portraitImage: text(model?.principalImage?.uri),
    photos: [],
    renders: [],
  };
}

export function mapSelectedModel(
  data: Partial<fullModelDTO>,
): SelectedDevelopmentModel {
  const recs = formattedBed(data.recs);
  return {
    id: text(data._id),
    developmentId: text(data.developmentId),
    notionId: text(data.notionId),
    developmentNotionId: text(data.developmentNotionId),
    name: text(data.nameModel),
    description: text(data.modelDescription),
    price: number(data.price),
    minPrice: number(data.minPrice),
    type: text(data.type),
    view: text(data.view),
    status: text(data.status),
    rec: recs.bedrooms,
    flex: recs.flex,
    roof: recs.roof,
    bath: parseCount(data.baths),
    parking: number(data.parkings),
    area: text(data.surface),
    has: texts(data.includes),
    portraitImage: text(data.principalImage?.uri),
    photos: mapImages(data.images),
    renders: Array.isArray(data.renders) ? data.renders.flatMap((render) => {
      const uri = text(render?.uri);
      return uri.trim() ? [{ name: text(render?.name), render: uri, columnName: text(render?.columnName) }] : [];
    }) : [],
  };
}

export function mapSelectedDevelopment(
  data: Partial<fullDevelopmentDTO>,
): SelectedDevelopmentMapped {
  const gallery = mapImages(data.images);
  return {
    development: {
      ...mapDevelopmentContext(data),
      name: text(data.developmentName),
      location: formatText(data.address),
      description: text(data.developmentDescription),
      image: text(data.principalImage?.uri),
      developmentGallery: gallery,
      amenities: texts(data.amenities),
    },
    models: Array.isArray(data.models) ? data.models.map(mapBaseModel) : [],
  };
}
