import { useRef, useState } from 'react'
import { useSessionDomain } from '@/contexts/auth/use-session-domain'
import { createBackendLeadV2Record, type CreateBackendLeadV2Payload, type DuplicateCheckResult } from '@/lib/api'
import {
  emptyLeadV2CreateForm,
  isLeadV2CreateFormValid,
  type LeadV2CreateForm,
} from '../types'
import { buildLeadCreatePayload, getLeadCreateOptionalError } from '../utils/lead-create'
import { getLeadCreateProperty } from '../services/lead-create-property'

type UseCreateLeadParams = {
  onCreated: () => unknown | Promise<unknown>
}

export function useCreateLead({ onCreated }: UseCreateLeadParams) {
  const { authToken } = useSessionDomain()
  const [isCreateLeadModalOpen, setIsCreateLeadModalOpen] = useState(false)
  const [createLeadForm, setCreateLeadForm] = useState<LeadV2CreateForm>(emptyLeadV2CreateForm)
  const [isCreatingLead, setIsCreatingLead] = useState(false)
  const [createLeadError, setCreateLeadError] = useState<string | null>(null)
  const [duplicateCheck, setDuplicateCheck] = useState<DuplicateCheckResult | null>(null)
  const [pendingPayload, setPendingPayload] = useState<CreateBackendLeadV2Payload | null>(null)
  const creatingRef = useRef(false)

  const editCreateLead = () => {
    if (creatingRef.current) return
    setDuplicateCheck(null)
    setPendingPayload(null)
    setCreateLeadError(null)
  }

  const updateCreateLeadField = (field: keyof LeadV2CreateForm, value: string) => {
    if (creatingRef.current) return
    editCreateLead()
    setCreateLeadForm((current) => ({
      ...current,
      [field]: value,
      ...(field === 'operation' && value !== current.operation
        ? { propertyOfInterestId: '' }
        : {}),
    }))
    setCreateLeadError(null)
  }

  const openCreateLeadModal = () => {
    editCreateLead()
    setIsCreateLeadModalOpen(true)
  }

  const closeCreateLeadModal = () => {
    if (creatingRef.current) return
    setIsCreateLeadModalOpen(false)
    setCreateLeadForm(emptyLeadV2CreateForm)
    editCreateLead()
  }

  const submitCreateLead = async (confirmDuplicate = false) => {
    if (creatingRef.current) return
    if (confirmDuplicate && (!duplicateCheck || !pendingPayload)) return
    if (!isLeadV2CreateFormValid(createLeadForm)) {
      setCreateLeadError('Completa todos los campos obligatorios para guardar el lead.')
      return
    }
    if (!authToken) {
      setCreateLeadError('No hay sesion activa para crear el lead.')
      return
    }

    const optionalError = getLeadCreateOptionalError(createLeadForm)
    if (optionalError) {
      setCreateLeadError(optionalError)
      return
    }
    let payload: CreateBackendLeadV2Payload | null = null
    creatingRef.current = true
    setIsCreatingLead(true)
    setCreateLeadError(null)
    try {
      if (confirmDuplicate && pendingPayload) {
        payload = { ...pendingPayload, confirmDuplicate: true }
      } else {
        const property = createLeadForm.propertyOfInterestId
          ? await getLeadCreateProperty(createLeadForm.propertyOfInterestId, authToken)
          : undefined
        payload = buildLeadCreatePayload(createLeadForm, property)
      }
      await createBackendLeadV2Record(payload, authToken)
    } catch (error) {
      const apiError = error as { status?: number; details?: { duplicateCheck?: DuplicateCheckResult } } | null
      const conflict = apiError?.details?.duplicateCheck
      if (payload && apiError?.status === 409 && conflict && Array.isArray(conflict.candidates) && conflict.window) {
        setDuplicateCheck(conflict)
        setPendingPayload(payload)
        return
      }
      const message = error && typeof error === 'object' && 'message' in error
        ? error.message
        : undefined

      const errorMessage = Array.isArray(message)
        ? message.filter((item): item is string => typeof item === 'string' && item.trim().length > 0).join('\n')
        : typeof message === 'string' ? message.trim() : ''
      setCreateLeadError(errorMessage || 'No se pudo crear el lead. Revisa la conexion e intenta de nuevo.')
      return
    } finally {
      creatingRef.current = false
      setIsCreatingLead(false)
    }

    setIsCreateLeadModalOpen(false)
    setCreateLeadForm(emptyLeadV2CreateForm)
    editCreateLead()
    await onCreated()
  }

  return {
    createLeadError,
    duplicateCheck,
    editCreateLead,
    createLeadForm,
    isCreatingLead,
    isCreateLeadModalOpen,
    openCreateLeadModal,
    closeCreateLeadModal,
    updateCreateLeadField,
    submitCreateLead: () => submitCreateLead(),
    confirmCreateLead: () => submitCreateLead(true),
  }
}
