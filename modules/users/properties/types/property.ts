import type {
  PropertyCatalogItemResponse,
} from "@/modules/users/properties/types/Property/property.response";
import type { GeoData } from "@/modules/users/properties/types/Property/property.model";

export type { GeoData } from "@/modules/users/properties/types/Property/property.model";

/**
 * Tipos de Propiedades
 */

/// aqui comienzan los tipos definidos para el catalogo
export type PropertyType = "house" | "apartment" | "land";
export type PropertyStatus = PropertyCatalogItemResponse["status"];

//// aqui terminan los tipos

///// aqui empiezan las interfaces

/** Property data used by appointment creation and editing selectors. */
export type DatePropertyCard = Pick<
  Property,
  "id" | "title" | "address" | "listingType"
>;

export interface Property {
  id: string;
  _id?: string;
  title: string;
  address: string;
  city: string;
  price: number;
  priceLabel?: string;
  currentValue?: number;
  type: PropertyType;
  status: PropertyStatus;
  listingType?: "rent" | "sale";
  amenities: string[];
  bedrooms?: number;
  bathrooms?: number;
  parking?: number;
  view?: string;
  isFurnished?: boolean;
  furnishedLabel?: string;
  solarPanelLabel?: string;
  sqMeters: number;
  size: number;
  description?: string;
  features?: string[];
  images?: string[];
  googleDriveImages?: string;
  locationUrl?: string;
  geoData?: GeoData | null;
  ownerId?: string;
  agentId?: string;
  monthlyRent?: number;
  purchasedWithUs?: boolean;
  createdAt: string;
  propertyDescription?: string;
  titlePropertie?: string;
}
