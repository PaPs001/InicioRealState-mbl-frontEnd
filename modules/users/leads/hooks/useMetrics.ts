import { useCallback, useRef, useState } from 'react'
import { useFocusEffect } from 'expo-router'
import { useSessionDomain } from '@/contexts/auth/use-session-domain'
import { getLeadsMetrics } from '@/lib/api/endpoints/leads'
import type { MetricData } from '@/modules/users/leads/types/leads.model'

export function useMetrics(agentName: string) {
  const { authToken } = useSessionDomain()
  const [metrics, setMetrics] = useState<MetricData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const request = useRef(0)
  const normalizedAgentName = agentName.trim()

  const reload = useCallback(async () => {
    const current = ++request.current
    setMetrics(null)
    setError(null)

    if (!authToken || !normalizedAgentName) {
      if (authToken && !normalizedAgentName) setError('No se identificó al agente para consultar sus métricas.')
      setIsLoading(false)
      return
    }

    setIsLoading(true)

    try {
      const response = await getLeadsMetrics(authToken, normalizedAgentName)
      if (current !== request.current) return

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

  useFocusEffect(useCallback(() => {
    void reload()
    return () => { request.current += 1 }
  }, [reload]))

  return { metrics, isLoading, error, reload }
}
