export type DevelopmentContext = {
  locationState: string;
  neighborhoodName: string;
  sellStatus: string;
  rangeRooms: string;
};

export type DevelopmentCardMapped = DevelopmentContext & {
  _id: string;
  notionId: string;
  name: string;
  minPrice: string | "";
  maxPrice: string | "";
  zone: string;
  location: string;
  view: string;
  status: string;
  image: string;
};

export type DevelopmentImage = {
  label: string;
  url: string;
};

export type SelectedDevelopment = DevelopmentContext & {
  name: string;
  location: string;
  image: string;
  description: string;
  developmentGallery: DevelopmentImage[];
  amenities: string[];
};

export type DevelopmentModel = {
  id: string;
  name: string;
  minPrice: number | null;
  maxPrice: number | null;
  price: number | null;
  type: string;
  view: string;
  status: string;
  rec?: number;
  flex?: number;
  roof?: number;
  bath?: number;
  parking: number | null;
  area: string;
  has: string[];
  portraitImage: string;
  photos: DevelopmentImage[];
  renders: { name: string; render: string }[];
};

export type SelectedDevelopmentMapped = {
  development: SelectedDevelopment;
  models: DevelopmentModel[];
};

export type SelectedDevelopmentModel = Omit<DevelopmentModel, "maxPrice" | "renders"> & {
  developmentId: string;
  notionId: string;
  developmentNotionId: string;
  description: string;
  renders: { name: string; render: string; columnName: string }[];
};
