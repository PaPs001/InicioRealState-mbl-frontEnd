import { Redirect, useLocalSearchParams } from 'expo-router'
import { useSessionDomain } from '@/contexts/auth/use-session-domain'
import { LeadTrackingScreen } from '@/modules/users/leads/screens/LeadTrackingScreen'
import { getParamValue } from '@/modules/users/leads/utils/leads-principal-utils'

export default function SelectedUserTrackingRoute() {
  const { isCoordinator, isLoading } = useSessionDomain()
  const params = useLocalSearchParams<{ userId?: string | string[] }>()
  if (isLoading) return null
  if (!isCoordinator) return <Redirect href="/userAdviser/lead-tracking" />
  if (!getParamValue(params.userId).trim()) return <Redirect href="/userCoordinator/lead-tracking" />
  return <LeadTrackingScreen />
}
