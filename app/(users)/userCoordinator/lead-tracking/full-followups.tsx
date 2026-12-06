import LeadFullFollowUpScreen from '@/modules/users/leads/screens/LeadFullFollowUpScreen'
import { useTrackingHistory } from '@/modules/users/leads/hooks/useTrackingHistory'

export default function FullFollowUpsRoute() {
  useTrackingHistory('full-followups')
  return <LeadFullFollowUpScreen />
}
