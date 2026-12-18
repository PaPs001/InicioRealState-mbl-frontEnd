import type { PropertyLead } from "@/modules/users/leads/types/lead";

let sessionToken: string | null = null
const records = new Map<string, PropertyLead>()

function useSession(token: string) {
  if (sessionToken !== token) {
    records.clear()
    sessionToken = token
  }
}

export function cacheLeadRecords(leads: PropertyLead[], token: string) {
  useSession(token)
  leads.forEach(lead => records.set(lead.id, lead))
}

export function getCachedLeadRecord(leadId: string, token: string) {
  useSession(token)
  return records.get(leadId) ?? null
}
