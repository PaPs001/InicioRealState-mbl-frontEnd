import type { PropertyLead } from "@/lib/types";
import { leadTrackingStatusCards } from "../constants/lead-tracking-layout";
import { resolveLeadTrackingStatus } from "../constants/lead-tracking-statuses";
import type { MetricData } from "../types/leads.model";

export function isUnclassifiedTrackingLead(lead: PropertyLead) {
  return resolveLeadTrackingStatus(lead.status) === null;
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
  leads: PropertyLead[],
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
