import type {
  RegisterClientType,
  RegisterProfileOption,
  RegisterProfileSection,
} from '@/modules/auth/types/registration';

const ownerPropertyProfileOptions: RegisterProfileOption[] = [
  { id: 'residential', label: 'Residencial', icon: 'register-owner-profile-residential.png' },
  { id: 'rentals', label: 'Rentas', icon: 'register-owner-profile-rentals.png' },
  { id: 'commercial', label: 'Comercial', icon: 'register-owner-profile-commercial.png' },
  { id: 'mixed', label: 'Mixtos', icon: 'register-owner-profile-mixed.png' },
]

const ownerPrimaryInterestOptions: RegisterProfileOption[] = [
  { id: 'manage', label: 'Gestionar propiedades', icon: 'register-owner-interest-manage.png' },
  { id: 'rentals', label: 'Rentas', icon: 'register-owner-interest-rentals.png' },
  { id: 'wealth', label: 'Patrimonio', icon: 'register-owner-interest-wealth.png' },
  { id: 'investment', label: 'Patrimonio e inversion', icon: 'register-owner-interest-investment.png' },
]

const ownerPriorityOptions: RegisterProfileOption[] = [
  { id: 'cashflow', label: 'Flujo mensual', icon: 'register-owner-priority-cashflow.png' },
  { id: 'growth', label: 'Crecimiento', icon: 'register-owner-priority-growth.png' },
  { id: 'security', label: 'Seguridad', icon: 'register-owner-priority-security.png' },
  { id: 'expansion', label: 'Expansion', icon: 'register-owner-priority-expansion.png' },
]

const advisorWorkFocusOptions: RegisterProfileOption[] = [
  { id: 'sales', label: 'Ventas', icon: 'register-owner-profile-residential.png' },
  { id: 'rentals', label: 'Rentas', icon: 'register-owner-interest-rentals.png' },
  { id: 'commercial-support', label: 'Apoyo comercial', icon: 'register-owner-profile-commercial.png' },
  { id: 'sales-and-rentals', label: 'Ventas y rentas', icon: 'register-owner-profile-mixed.png' },
]

const advisorClientTypeOptions: RegisterProfileOption[] = [
  { id: 'buyers', label: 'Compradores', icon: 'register-owner-interest-investment.png' },
  { id: 'tenants', label: 'Inquilinos', icon: 'register-owner-interest-rentals.png' },
  { id: 'owners', label: 'Propietarios', icon: 'register-owner-priority-security.png' },
  { id: 'investors', label: 'Inversionistas', icon: 'register-owner-interest-wealth.png' },
]

const advisorPropertyTypeOptions: RegisterProfileOption[] = [
  { id: 'house', label: 'Casa', icon: 'register-owner-profile-residential.png' },
  { id: 'apartment', label: 'Departamento', icon: 'register-owner-priority-growth.png' },
  { id: 'commercial', label: 'Comercial', icon: 'register-owner-profile-commercial.png' },
  { id: 'land', label: 'Terrenos', icon: 'register-owner-priority-expansion.png' },
]

export const ownerProfileSections: RegisterProfileSection[] = [
  {
    field: 'propertyProfile',
    title: 'Perfil de propietario',
    options: ownerPropertyProfileOptions,
  },
  {
    field: 'primaryInterest',
    title: 'Me interesa principalmente',
    options: ownerPrimaryInterestOptions,
  },
  {
    field: 'priority',
    title: 'Mis prioridades',
    options: ownerPriorityOptions,
  },
]

const advisorProfileSections: RegisterProfileSection[] = [
  {
    field: 'propertyProfile',
    title: 'Que area trabajaras principalmente?',
    options: advisorWorkFocusOptions,
  },
  {
    field: 'primaryInterest',
    title: 'Que tipo de clientes atenderas con mayor frecuencia?',
    options: advisorClientTypeOptions,
  },
  {
    field: 'priority',
    title: 'Que tipo de propiedad trabajas principales?',
    options: advisorPropertyTypeOptions,
  },
]

export const registerProfileSectionsByClientType: Record<RegisterClientType, RegisterProfileSection[]> = {
  advisor: advisorProfileSections,
  owner: ownerProfileSections,
  renter: ownerProfileSections,
  tenant: ownerProfileSections,
}
