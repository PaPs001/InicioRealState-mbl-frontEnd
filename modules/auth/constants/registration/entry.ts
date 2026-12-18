import type { RegisterEntryOption } from '@/modules/auth/types/registration'

export const registerEntryOptions: RegisterEntryOption[] = [
  {
    id: 'advisor',
    title: 'Asesor',
    description: 'Acompaña clientes y gestiona oportunidades',
  },
  /*{
    id: 'coordinator',
    title: 'Coordinador',
    description: 'Coordina asesores, citas y seguimientos',
  },*/
  {
    id: 'owner',
    title: 'Propietario',
    description: 'Consulta el avance de tu propiedad',
  },
  {
    id: 'renter',
    title: 'Inquilino',
    description: 'Pagos, reportes e incidencias',
  },
  {
    id: 'tenant',
    title: 'Busco Propiedad',
    description: 'Ver ventas, rentas, promociones y agendar cita',
  },
]
