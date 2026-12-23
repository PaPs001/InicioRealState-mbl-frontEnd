import {
  LEAD_TRACKING_STATUSES,
  type LeadTrackingStatus,
} from "./constants/lead-tracking-statuses";
import { LEAD_ORIGINS, type LeadOrigin } from "./constants/lead-origins";

export type LeadV2CreateForm = {
  fullName: string;
  phone: string;
  email: string;
  status: LeadTrackingStatus;
  lastContactDate: string;
  minimumBudget: string;
  maxinumBudget: string;
  prototipe: string;
  firstContact: string;
  interestZone: string;
  birthDate: string;
  age: string;
  startDate: string;
  interestDevelopment: string;
  origin: LeadOrigin | "";
  operation: string;
  nationality: string;
  propertyOfInterestId: string;
};

export function isLeadV2CreateFormValid(form: LeadV2CreateForm) {
  return (
    [
      form.fullName,
      form.phone,
      form.lastContactDate,
      form.origin,
      form.operation,
    ].every((value) => value.trim().length > 0) &&
    (LEAD_TRACKING_STATUSES as readonly string[]).includes(form.status) &&
    (LEAD_ORIGINS as readonly string[]).includes(form.origin) &&
    (form.operation === "rent" || form.operation === "sale")
  );
}

export const emptyLeadV2CreateForm: LeadV2CreateForm = {
  fullName: "",
  phone: "",
  email: "",
  status: "LEAD NUEVO🥳",
  lastContactDate: "",
  minimumBudget: "",
  maxinumBudget: "",
  prototipe: "",
  firstContact: "",
  interestZone: "",
  birthDate: "",
  age: "",
  startDate: "",
  interestDevelopment: "",
  origin: "Referido",
  operation: "rent",
  nationality: "",
  propertyOfInterestId: "",
};
