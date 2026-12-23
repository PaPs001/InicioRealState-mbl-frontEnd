/**
 * Tipos de Leads y Agentes
 */

import type { LeadReadStatus } from "@/modules/users/leads/constants/lead-tracking-statuses"

export type LeadStatus = LeadReadStatus
export type LeadContactType = 'call' | 'whatsapp' | 'email' | 'visit' | 'meeting'
export type LeadSearchIntent = 'sale' | 'rent'

export interface LeadFollowUp {
  id: string
  leadId?: string
  clientId?: string
  followNumber?: string
  date: string
  type: LeadContactType
  result?: string
  notes: string
  nextAction?: string
  nextActionDate?: string
}
