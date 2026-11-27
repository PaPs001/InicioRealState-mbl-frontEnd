import type { LeadTrackingStatus } from "../constants/lead-tracking-statuses";

export interface MetricData {
    nameStatus: LeadTrackingStatus;
    count: number;
}

export interface SelectedLead {
    _id: string;
    name: string;
    assignedProperty: string;
    agent: string;
    status: LeadTrackingStatus;
    phone: string;
    gmail: string;
    presupuesto: string;
    formaPago: string;
    origin: string;
    prototype: string;
    leadNotionId: string;
}

export interface LeadCard extends Pick<SelectedLead, "_id" | "agent" | "name" | "status" | "phone" | "origin" | "presupuesto" | "prototype"> {
    leadNotionId?: string;
    firstContactDate?: Date;
    createdAt: Date;
    lastFollowUpAt?: Date;
}
