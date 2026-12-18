import {
  ownerProfileSections,
  registerProfileSectionsByClientType,
} from '@/modules/auth/constants/registration/profile';
import type {
  RegisterClientType,
  RegisterProfileSelection,
  RegisterProfileField,
  RegisterProfileSection,
} from '@/modules/auth/types/registration';

export function getRegisterProfileClientType(value: string | string[] | undefined): RegisterClientType {
  const clientType = getParamValue(value) as RegisterClientType
  if (clientType === 'advisor' || clientType === 'owner' || clientType === 'renter' || clientType === 'tenant') {
    return clientType
  }

  return 'owner'
}

export function getRegisterProfileSections(clientType: RegisterClientType) {
  return registerProfileSectionsByClientType[clientType] ?? ownerProfileSections
}

export function toggleRegisterProfileSelection(
  selection: RegisterProfileSelection,
  field: RegisterProfileField,
  value: string,
): RegisterProfileSelection {
  const currentValues = selection[field] ?? []
  const nextValues = currentValues.includes(value)
    ? currentValues.filter((currentValue) => currentValue !== value)
    : [...currentValues, value]

  return {
    ...selection,
    [field]: nextValues,
  }
}

export function isRegisterProfileSelectionComplete(selection: RegisterProfileSelection) {
  return Boolean(
    selection.propertyProfile?.length && selection.primaryInterest?.length && selection.priority?.length,
  )
}

export function getRegisterProfileValidationErrors(
  selection: RegisterProfileSelection,
  sections: RegisterProfileSection[],
) {
  return sections
    .filter((section) => !selection[section.field]?.length)
    .map((section) => `${section.title}: selecciona al menos una opcion.`)
}

export function getRegisterProfileParams(
  params: Record<string, string | string[] | undefined>,
  selection: RegisterProfileSelection,
) {
  return {
    clientType: getRegisterProfileClientType(params.clientType),
    registrationAccess: '1',
    fullName: getParamValue(params.fullName),
    email: getParamValue(params.email),
    phone: getParamValue(params.phone),
    password: getParamValue(params.password),
    emailVerificationToken: getParamValue(params.emailVerificationToken),
    propertyProfile: selection.propertyProfile ?? [],
    primaryInterest: selection.primaryInterest ?? [],
    priority: selection.priority ?? [],
  } as const
}

function getParamValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] ?? '' : value ?? ''
}
