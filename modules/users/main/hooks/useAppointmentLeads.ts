import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { AppointmentLeadOption } from "@/modules/users/leads/types/leads.model";
import { getAllLeadRecords } from '@/modules/users/leads/services/lead-records'
import { isClosedLeadStatus } from '@/modules/users/leads/constants/lead-tracking-statuses'

export function useAppointmentLeads({ authToken, enabled }: { authToken: string | null; enabled: boolean }) {
  const [leads, setLeads] = useState<AppointmentLeadOption[]>([])
  const [isLeadsLoading, setIsLeadsLoading] = useState(false)
  const [leadsError, setLeadsError] = useState<string | null>(null)
  const request = useRef<AbortController | null>(null)

  const loadLeads = useCallback(async () => {
    request.current?.abort()
    const controller = new AbortController()
    request.current = controller
    setLeadsError(null)
    if (!authToken || !enabled) {
      setLeads([])
      setIsLeadsLoading(false)
      return
    }
    setIsLeadsLoading(true)
    try {
      const records = await getAllLeadRecords(authToken, controller.signal)
      if (!controller.signal.aborted) setLeads(records)
    } catch (error) {
      if (!controller.signal.aborted) {
        console.warn('No se pudieron cargar los leads para la cita:', error)
        setLeads([])
        setLeadsError('No se pudieron cargar los leads. Intenta nuevamente.')
      }
    } finally {
      if (!controller.signal.aborted) setIsLeadsLoading(false)
    }
  }, [authToken, enabled])

  useEffect(() => {
    setLeads([])
    void loadLeads()
    return () => request.current?.abort()
  }, [loadLeads])

  const appointmentLeadOptions = useMemo(() => leads
    .filter(lead => !isClosedLeadStatus(lead.status))
    .sort((current, next) => current.name.localeCompare(next.name)), [leads])

  return { appointmentLeadOptions, isLeadsLoading, leadsError, leads, loadLeads }
}
