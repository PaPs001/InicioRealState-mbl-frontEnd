import { useLocalSearchParams, usePathname } from 'expo-router'
import { getParamValue } from '../utils/leads-principal-utils'

export function useLeadTrackingRoutes() {
  const pathname = usePathname()
  const params = useLocalSearchParams<{ userId?: string | string[]; userName?: string | string[] }>()
  const userId = getParamValue(params.userId).trim() || undefined
  const userName = getParamValue(params.userName)
  const mode = pathname.startsWith('/userCoordinator') ? 'coordinator' : 'advisor'
  const basePath = mode === 'coordinator'
    ? '/userCoordinator/lead-tracking'
    : '/userAdviser/lead-tracking'

  return {
    userId,
    userName,
    userParams: userId ? { userId, userName } : {},
    mode,
    entry: basePath,
    index: mode === 'coordinator' && userId ? '/userCoordinator/lead-tracking/overview' : basePath,
    selecting: `${basePath}/selecting`,
    detail: `${basePath}/detail`,
    followups: `${basePath}/followups`,
  } as const
}
