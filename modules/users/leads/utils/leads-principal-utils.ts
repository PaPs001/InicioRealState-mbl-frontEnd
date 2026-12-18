import type { LeadStatus, PropertyLead } from "@/modules/users/leads/types/lead";

export function getParamValue(value?: string | string[]) {
  if (Array.isArray(value)) return value[0] ?? ''
  return value ?? ''
}

export function getLeadPropertyLabel(lead: Pick<PropertyLead, 'propertyId' | 'interestDevelopment' | 'prototype'>): string {
  const development = lead.interestDevelopment?.trim()
  const prototype = lead.prototype?.trim()
  if (development || prototype) return [development, prototype].filter(Boolean).join(' · ')
  const id = lead.propertyId?.trim()
  return id && id !== 'manual-lead' ? `ID de propiedad: ${id}` : 'Sin propiedad asignada'
}

export function getLastContactLabel(lead: PropertyLead) {
  const date = lead.lastContactDate || lead.firstContactDate || lead.createdDate
  if (!date) return 'Sin contacto registrado'
  const days = getDaysSince(date)
  if (days === null) return 'Ultimo contacto sin fecha'
  if (days === 0) return 'Ultimo contacto hoy'
  if (days === 1) return 'Ultimo contacto ayer'
  return `Ultimo contacto hace ${days} dias`
}

export function getDaysSince(value?: string) {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return Math.max(0, Math.floor((Date.now() - date.getTime()) / 86400000))
}

export function formatLeadStatus(status: LeadStatus) {
  return status === 'unclassified' ? 'Sin clasificar' : status || 'Sin estado'
}
