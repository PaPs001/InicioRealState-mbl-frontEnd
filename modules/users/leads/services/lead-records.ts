import { getLeadPage, type LeadPageFilters } from '@/lib/api/endpoints/leads'
import type { PropertyLead } from '@/lib/types'

function checkAborted(signal?: AbortSignal) {
  if (signal?.aborted) {
    const error = new Error('La consulta de leads fue cancelada.')
    error.name = 'AbortError'
    throw error
  }
}

async function* leadPages(token: string, filters: Omit<LeadPageFilters, 'cursor'>, signal?: AbortSignal) {
  let cursor: string | undefined
  const seenCursors = new Set<string>()
  while (true) {
    checkAborted(signal)
    const page = await getLeadPage({ ...filters, cursor }, token, signal)
    checkAborted(signal)
    yield page.leads
    if (!page.haveOtherPage) return
    if (!page.nextCursor || seenCursors.has(page.nextCursor)) {
      throw new Error('El servicio de leads devolvió un cursor que no avanza.')
    }
    seenCursors.add(page.nextCursor)
    cursor = page.nextCursor
  }
}

// Appointment selectors and duplicate checks need every page, not just the first ten records.
export async function getAllLeadRecords(token: string, signal?: AbortSignal): Promise<PropertyLead[]> {
  const leads = new Map<string, PropertyLead>()
  for await (const page of leadPages(token, {}, signal)) {
    page.forEach(lead => leads.set(lead.id, lead))
  }
  return [...leads.values()]
}

// No individual-detail endpoint is part of the current API contract.
export async function findLeadRecord(leadId: string, token: string, status?: string, signal?: AbortSignal) {
  const scopes = status === undefined ? [{}] : [{ status }, {}]
  for (const filters of scopes) {
    for await (const page of leadPages(token, filters, signal)) {
      const lead = page.find(record => record.id === leadId)
      if (lead) return lead
    }
  }
  return null
}
