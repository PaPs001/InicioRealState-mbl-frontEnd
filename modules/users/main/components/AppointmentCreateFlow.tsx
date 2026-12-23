import {usePathname} from 'expo-router'

import type { DatePropertyCard } from "@/modules/users/properties/types/property";
import type { AppointmentLeadOption } from "@/modules/users/leads/types/leads.model";
import {useOperationMode} from '@/modules/settings'
import {AppointmentCreateModal} from './AppointmentCreateModal'
import {useAppointmentCreateFlow} from '../hooks/useAppointmentCreateFlow'

type Props = {
  initialLead?: AppointmentLeadOption
  initialProperty?: DatePropertyCard
  onClose: () => void
  onCreated?: () => void
  visible: boolean
  lockAppointmentType?: boolean
}

export function AppointmentCreateFlow(props: Props) {
  const pathname = usePathname()
  const {capabilities} = useOperationMode()
  const {modalProps} = useAppointmentCreateFlow({...props, capabilities, returnPath: pathname})
  return <AppointmentCreateModal {...modalProps} />
}
