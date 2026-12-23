import type { LeadTrackingStatus } from "../constants/lead-tracking-statuses";

export type LeadPropertyInput = {
  id: string;
  idNotion: string;
  name: string;
};

export type CreateBackendLeadV2Payload = {
  fullName: string;
  status: LeadTrackingStatus;
  operation: string;
  origin: string;
  phone?: string;
  email?: string;
  prototipe?: string;
  firstContact?: string;
  minimumBudget?: string;
  maxinumBudget?: string;
  interestZone?: string;
  birthDate?: string;
  age?: number | string;
  nationality?: string;
  startDate?: string;
  lastContactDate?: string;
  interestDevelopment?: string;
  property?: LeadPropertyInput;
  confirmDuplicate?: boolean;
};
