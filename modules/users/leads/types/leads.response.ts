// JSON contracts returned by the lead endpoints. Dates arrive as strings.
export interface GeneralLeadsResponse {
  _id?: string;
  id: string;
  leadNotionId?: string | null;
  fullName?: string | null;
  agent?: string | null;
  agentId?: string | null;
  phone?: string | null;
  status?: string | null;
  origin?: string | null;
  operation?: string | null;
  createdAt?: string | null;
}

export interface LeadPropertyResponse {
  id: string;
  idNotion: string;
  name: string;
}

export interface SelectedLeadResponse extends GeneralLeadsResponse {
  email?: string | null;
  firstContact?: string | null;
  minimumBudget?: string | null;
  maxinumBudget?: string | null;
  interestZone?: string | null;
  birthDate?: string | null;
  age?: number | string | null;
  nationality?: string | null;
  startDate?: string | null;
  lastContactDate?: string | null;
  prototipe?: string | null;
  interestDevelopment?: string | null;
  budget?: string | null;
  typePayment?: string | null;
  property?: LeadPropertyResponse | null;
  devices?: { deviceId: string; publicKey: string }[];
  updatedAt?: string | null;
}

export type PhotoResponse = {
  key: string;
  url: string;
};

export type ProfilePhotoResponse = {
  profilephoto: PhotoResponse;
};

export interface UsersInformationResponse {
  _id: string;
  email: string | null;
  name: string;
  phone: string | null;
  country: string | null;
  files?: { profilephoto?: PhotoResponse | null } | null;
}

export interface MetricDataResponse {
  _id?: string | null;
  count: number;
}
