import type { RegisterClientType, RegisterFinalOption } from '@/modules/auth/types/registration'

export const REGISTER_FINAL_NOTES_LIMIT = 200

export const registerPreferredChannelOptions = [
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'email', label: 'Correo' },
  { id: 'call', label: 'Llamada' },
  { id: 'date', label: 'Cita presencial' },
  { id: 'videoCall', label: 'Videollamada ' },
  { id: 'others', label: 'Otros'}
]

export const registerPlatformNotificationOptionsByClientType: Record<RegisterClientType, RegisterFinalOption[]> = {
  advisor: [
    { id: 'mezcales', label: 'Mezcales' },
    { id: 'nuevo-Vallarta', label: 'Nuevo Vallarta' },
    { id: 'bucerias', label: 'Bucerias' },
    { id: 'versalles', label: 'Versalles'},
    { id: 'puerto-vallarta', label: 'Puerto Vallarta'},
    { id: 'others', label: 'Otros'}
  ],
  owner: [
    { id: 'owner-property-updates', label: 'Avance de propiedad' },
    { id: 'owner-prospect-activity', label: 'Actividad de prospectos' },
    { id: 'owner-documents', label: 'Documentos' },
  ],
  renter: [
    { id: 'renter-payments', label: 'Pagos' },
    { id: 'renter-incidents', label: 'Incidencias' },
    { id: 'renter-announcements', label: 'Avisos' },
  ],
  tenant: [
    { id: 'mezcales', label: 'Mezcales' },
    { id: 'nuevo-Vallarta', label: 'Nuevo Vallarta' },
    { id: 'bucerias', label: 'Bucerias' },
    { id: 'versalles', label: 'Versalles'},
    { id: 'puerto-vallarta', label: 'Puerto Vallarta'},
    { id: 'others', label: 'Otros'}
  ],
}

export const registerPlatformNotificationOptions = registerPlatformNotificationOptionsByClientType.owner
