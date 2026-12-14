import { LeadTrackingScreen } from '@/modules/users/leads/screens/LeadTrackingScreen'
import LeadsUsersScreen from '@/modules/users/leads/screens/LeadsUsersScreen'
import { useSessionDomain } from '@/contexts/auth/use-session-domain'

export default function LeadTrackingRoute() {
  const { isCoordinator } = useSessionDomain()
  return isCoordinator ? <LeadsUsersScreen /> : <LeadTrackingScreen />
}
