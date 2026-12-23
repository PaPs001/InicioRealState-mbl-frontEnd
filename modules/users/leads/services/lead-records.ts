import { getLeadPage, type LeadPageFilters } from '@/lib/api/endpoints/leads'
import type { LeadCard as LeadCardModel } from "@/modules/users/leads/types/leads.model";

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
export async function getAllLeadRecords(token: string, signal?: AbortSignal): Promise<LeadCardModel[]> {
  const leads = new Map<string, LeadCardModel>()
  for await (const page of leadPages(token, {}, signal)) {
    page.forEach(lead => leads.set(lead.id, lead))
  }
  return [...leads.values()]
}
