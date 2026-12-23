import type { LeadV2CreateForm } from "../types";
import type { CreateBackendLeadV2Payload, LeadPropertyInput } from "../types/lead-create";

export function getLeadCreateOptionalError(form: Pick<LeadV2CreateForm,
  "email" | "minimumBudget" | "maxinumBudget" | "age" | "firstContact" | "birthDate" | "startDate" | "lastContactDate"
>): string | null {
  if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    return "Escribe un correo válido.";
  }
  for (const value of [form.minimumBudget, form.maxinumBudget]) {
    if (value.trim() && (!Number.isFinite(Number(value)) || Number(value) < 0)) {
      return "Los presupuestos deben ser números mayores o iguales a cero.";
    }
  }
  if (form.minimumBudget.trim() && form.maxinumBudget.trim()
    && Number(form.minimumBudget) > Number(form.maxinumBudget)) {
    return "El presupuesto mínimo no puede superar al máximo.";
  }
  if (form.age.trim() && (!Number.isInteger(Number(form.age)) || Number(form.age) < 0)) {
    return "La edad debe ser un número entero mayor o igual a cero.";
  }
  for (const value of [form.firstContact, form.birthDate, form.startDate, form.lastContactDate]) {
    if (value.trim() && !Number.isFinite(Date.parse(value))) {
      return "Revisa las fechas del lead.";
    }
  }
  return null;
}

export function buildLeadCreatePayload(
  form: LeadV2CreateForm,
  property?: LeadPropertyInput,
): CreateBackendLeadV2Payload {
  const payload: CreateBackendLeadV2Payload = {
    fullName: form.fullName.trim(),
    status: form.status,
    origin: form.origin.trim(),
    operation: form.operation,
  };
  for (const field of [
    "phone", "email", "lastContactDate", "minimumBudget", "maxinumBudget",
    "prototipe", "firstContact", "interestZone", "birthDate", "age",
    "nationality", "startDate", "interestDevelopment",
  ] as const) {
    const value = form[field].trim();
    if (value) payload[field] = value;
  }
  if (property) payload.property = property;
  return payload;
}
