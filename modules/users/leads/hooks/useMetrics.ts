import { useCallback, useEffect, useRef, useState } from 'react'
import { useSessionDomain } from '@/contexts/auth/use-session-domain'
import { getLeadsMetrics } from '@/lib/api/endpoints/leads'
import type { MetricData } from '@/modules/users/leads/types/leads.model'

export function useMetrics(agentName: string) {
  const { authToken } = useSessionDomain()
  const [metrics, setMetrics] = useState<MetricData[] | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const request = useRef(0)
  const normalizedAgentName = agentName.trim()

  const reload = useCallback(async () => {
    const current = ++request.current
    setMetrics(null)
    setError(null)

    if (!authToken || !normalizedAgentName) {
      setIsLoading(false)
      return
    }

    setIsLoading(true)

    try {
      const response = await getLeadsMetrics(authToken, normalizedAgentName)
      if (current !== request.current) return

      console.log('[useMetrics] Metricas recibidas:', response)
      setMetrics(response)
    } catch (cause) {
      if (current !== request.current) return

      const message = cause instanceof Error
        ? cause.message
        : 'No se pudieron obtener las metricas.'
      console.error('[useMetrics] Error al obtener metricas:', message)
      setError(message)
    } finally {
      if (current === request.current) setIsLoading(false)
    }
  }, [authToken, normalizedAgentName])

  useEffect(() => {
    void reload()
    return () => { request.current += 1 }
  }, [reload])

  return { metrics, isLoading, error, reload }
}
