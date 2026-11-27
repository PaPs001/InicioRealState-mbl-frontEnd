import type { LeadTrackingStatus } from "../constants/lead-tracking-statuses";

export interface leadResponse {
  _id: string;
  id: string;
  zone: string;
  adsCampain: string;
  advancePayment: string;
  age: number;
  agent: string;
  birthdate: string;
  client: string;
  contactDate: Date;
  createdAt: Date;
  email: string;
  fullName: string;
  leadNotionId: string;
  maritalStatus: string;
  maxinumBudget: string;
  minimumBudget: string;
  monthlyIncome: string;
  nationality: string;
  ocupation: string;
  operation: string;
  origin: string;
  phone: string;
  propertyType: string;
  residency: string;
  status: LeadTrackingStatus;
  updatedAt: string;
  userId: string;
  agentId: string;
  country: string;
}

export type PhotoResponse = {
  key: string;
  url: string;
};

export type ProfilePhotoResponse = {
  profilephoto: PhotoResponse;
};

export interface UsersInformationResponse {
  email: string;
  name: string;
  phone: string;
  country: string;
  files: ProfilePhotoResponse;
}

export interface MetricDataResponse {
  _id: LeadTrackingStatus;
  count: number;
}

export interface SelectedLeadResponse {
  _id: string;
  id: string;
  agent: string;
  createdAt: Date;
  email: string;
  fullName: string;
  leadNotionId: string;
  origin: string;
  phone: string;
  status: LeadTrackingStatus;
  updatedAt: Date;
  agentId: string;
  lastFollowUpAt: Date;
  InterestDevelopment: string;
  appointmentScheduled: string;
  firstContactDate: Date;
  prototipe: string;
}

export interface GeneralLeadsResponse extends Pick<
  SelectedLeadResponse,
  | "_id"
  | "id"
  | "agent"
  | "createdAt"
  | "fullName"
  | "origin"
  | "phone"
  | "status"
> {}
