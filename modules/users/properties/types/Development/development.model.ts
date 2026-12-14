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
  minPrice: string;
  price: number | null;
  type: string;
  view: string;
  status: string;
  rec: string;
  bath: string;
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
