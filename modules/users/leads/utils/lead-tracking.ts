import type { LeadCard as LeadCardModel } from "@/modules/users/leads/types/leads.model";
import { leadTrackingStatusCards } from "../constants/lead-tracking-layout";
import {
  isLeadStatus,
  resolveLeadTrackingStatus,
  UNCLASSIFIED_LEAD_STATUS,
} from "../constants/lead-tracking-statuses";
import type { MetricData } from "../types/leads.model";

export function isUnclassifiedTrackingLead(lead: LeadCardModel) {
  return resolveLeadTrackingStatus(lead.status) === null;
}

export function filterTrackingLeadsByCategory(leads: LeadCardModel[], status: string) {
  return leads.filter((lead) =>
    status === UNCLASSIFIED_LEAD_STATUS
      ? isUnclassifiedTrackingLead(lead)
      : isLeadStatus(lead.status, status),
  );
}

export function buildLeadTrackingGroups(metrics: MetricData | null) {
  return leadTrackingStatusCards.map((card) => {
    const status = resolveLeadTrackingStatus(card.title);
    return {
      ...card,
      numberLeads: status ? (metrics?.countsByStatus[status] ?? 0) : 0,
    };
  });
}

export function searchTrackingLeadsByName(
  leads: LeadCardModel[],
  query: string,
) {
  const normalize = (value: string) =>
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  const search = normalize(query);
  return search
    ? leads.filter((lead) => normalize(lead.name || "").includes(search))
    : leads;
}
