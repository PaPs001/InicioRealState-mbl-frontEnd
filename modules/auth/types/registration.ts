export type RegisterClientType = 'advisor' /*| 'coordinator'*/ | 'owner' | 'renter' | 'tenant'

export type RegisterEntryOption = {
  id: RegisterClientType
  title: string
  description: string
}

export type RegisterAccessFormData = {
  fullName: string
  email: string
  phone: string
  password: string
}

export type RegisterAccessField = keyof RegisterAccessFormData

export type RegisterProfileSelection = {
  propertyProfile?: string[]
  primaryInterest?: string[]
  priority?: string[]
}

export type RegisterProfileField = keyof RegisterProfileSelection

export type RegisterProfileOption = {
  id: string
  label: string
  icon: string
}

export type RegisterProfileSection = {
  field: RegisterProfileField
  title: string
  options: RegisterProfileOption[]
}

export type RegisterFinalSelection = {
  preferredChannel?: string[]
  platformNotification?: string[]
  notes: string
}

export type RegisterFinalOption = {
  id: string
  label: string
}

export type RegisterVerificationParams = RegisterAccessFormData & {
  clientType: RegisterClientType
  registrationAccess: '1'
  emailVerificationToken?: string
}
