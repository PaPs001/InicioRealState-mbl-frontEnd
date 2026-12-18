import type { RegisterClientType } from '@/modules/auth/types/registration'

function getRegisterRoute(clientType: RegisterClientType) {
  const routes: Record<RegisterClientType, string> = {
    advisor: '/regAdvisor',
    //coordinator: '/regCoordinator-new',
    owner: '/regOwnerHouse',
    renter: '/regInquilino',
    tenant: '/regSearcher',
  }

  return routes[clientType] as never
}

export function getRegisterEntryRoute(clientType: RegisterClientType) {
  return getRegisterRoute(clientType)
}
