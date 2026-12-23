import type { LeadTrackingStatus } from "../constants/lead-tracking-statuses";

export interface MetricData {
    countsByStatus: Record<LeadTrackingStatus, number>;
    unclassifiedCount: number;
    totalCount: number;
}

export interface LeadCard {
  id: string;
  leadNotionId?: string;
  name: string;
  phone: string;
  agent: string;
  agentId: string;
  status: string;
  origin: string;
  operation: "rent" | "sale" | null;
  rawOperation: string;
  createdAt: string | null;
}

export interface LeadProperty {
  id: string;
  idNotion: string;
  name: string;
}

export interface SelectedLead extends LeadCard {
  email: string;
  property: LeadProperty | null;
  prototype: string;
  interestDevelopment: string;
  firstContact: string | null;
  lastContactDate: string | null;
  minimumBudget: string;
  maxinumBudget: string;
  budget: string;
  typePayment: string;
  interestZone: string;
  birthDate: string | null;
  age: number | string | null;
  nationality: string;
  startDate: string | null;
  updatedAt: string | null;
}

/** Minimal information shared by appointment lead selectors. */
export interface AppointmentLeadOption extends LeadCard {
  email?: string;
  property?: LeadProperty | null;
}
