import type { LeadCard, SelectedLead } from "../types/leads.model";
import type { GeneralLeadsResponse, SelectedLeadResponse } from "../types/leads.response";

const text = (value: string | null | undefined) => value?.trim() || "";

function date(value: string | null | undefined): string | null {
  if (!value || !Number.isFinite(Date.parse(value))) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  return new Date(value).toISOString();
}

export function normalizeLeadOperation(value?: string | null): LeadCard["operation"] {
  switch (text(value).toLowerCase()) {
    case "rent": case "renta": return "rent";
    case "sale": case "venta": return "sale";
    default: return null;
  }
}

export function mapLeadCard(response: GeneralLeadsResponse): LeadCard {
  const id = text(response.id);
  if (!id) throw new Error("El servicio devolvió un lead sin identificador interno.");
  return {
    id,
    leadNotionId: text(response.leadNotionId) || undefined,
    name: text(response.fullName) || "Lead sin nombre",
    phone: text(response.phone),
    agent: text(response.agent),
    agentId: text(response.agentId),
    status: text(response.status),
    origin: text(response.origin),
    operation: normalizeLeadOperation(response.operation),
    rawOperation: text(response.operation),
    createdAt: date(response.createdAt),
  };
}

export function mapSelectedLead(response: SelectedLeadResponse): SelectedLead {
  return {
    ...mapLeadCard(response),
    email: text(response.email),
    property: response.property ? {
      id: text(response.property.id),
      idNotion: text(response.property.idNotion),
      name: text(response.property.name),
    } : null,
    prototype: text(response.prototipe),
    interestDevelopment: text(response.interestDevelopment),
    firstContact: date(response.firstContact),
    lastContactDate: date(response.lastContactDate),
    minimumBudget: text(response.minimumBudget),
    maxinumBudget: text(response.maxinumBudget),
    budget: text(response.budget),
    typePayment: text(response.typePayment),
    interestZone: text(response.interestZone),
    birthDate: date(response.birthDate),
    age: response.age ?? null,
    nationality: text(response.nationality),
    startDate: date(response.startDate),
    updatedAt: date(response.updatedAt),
  };
}
