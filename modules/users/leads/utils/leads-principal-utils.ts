import type { LeadCard, SelectedLead } from "../types/leads.model";

export function getParamValue(value?: string | string[]) {
  if (Array.isArray(value)) return value[0] ?? ''
  return value ?? ''
}

export function getLeadPropertyLabel(lead: Pick<SelectedLead, "property" | "interestDevelopment" | "prototype">): string {
  if (lead.property?.name) return lead.property.name;
  const interest = [lead.interestDevelopment, lead.prototype].filter(Boolean).join(" \u00b7 ");
  return interest || "Sin propiedad asignada";
}

export function getLeadBudgetLabel(lead: Pick<SelectedLead, "minimumBudget" | "maxinumBudget" | "budget">): string {
  if (lead.minimumBudget && lead.maxinumBudget) {
    return lead.minimumBudget === lead.maxinumBudget ? lead.minimumBudget : `${lead.minimumBudget} - ${lead.maxinumBudget}`;
  }
  if (lead.minimumBudget) return `Desde ${lead.minimumBudget}`;
  if (lead.maxinumBudget) return `Hasta ${lead.maxinumBudget}`;
  return lead.budget || "Sin registrar";
}

export function getLeadCreatedLabel(lead: Pick<LeadCard, "createdAt">) {
  const days = getDaysSince(lead.createdAt ?? undefined);
  if (days === null) return "Sin fecha de registro";
  if (days === 0) return "Creado hoy";
  if (days === 1) return "Creado ayer";
  return `Creado hace ${days} dias`;
}

export function getDaysSince(value?: string) {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return Math.max(0, Math.floor((Date.now() - date.getTime()) / 86400000))
}

export function formatLeadStatus(status: string) {
  return status === 'unclassified' ? 'Sin clasificar' : status || 'Sin estado'
}
