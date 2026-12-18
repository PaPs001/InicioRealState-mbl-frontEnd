import { useState } from 'react'
import { Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { ArrowLeft, ArrowRight } from 'lucide-react-native'

import LogoIRSPrincipal from '@/assets/logoIRSprincipal.svg'
import { useSessionDomain } from '@/contexts/auth/use-session-domain'
import {
  getRegistrationHomeRoute,
  registerUserByClientType,
} from "@/modules/auth/services/registration/registration-flows";
import {
  getRegisterFinalClientType,
  getRegisterFinalParams,
  getRegisterPlatformNotificationOptions,
  getRegisterFinalValidationErrors,
  isRegisterFinalSelectionComplete,
  normalizeRegisterFinalNotes,
  toggleRegisterFinalSelection,
} from "@/modules/auth/utils/registration/register-user-final";
import {
  REGISTER_FINAL_NOTES_LIMIT,
  registerPreferredChannelOptions,
} from "@/modules/auth/constants/registration/final";
import { type RegisterFinalSelection } from "@/modules/auth/types/registration";
import { registerOwnerFinalStyles } from './final.styles'
import { registerOwnerAccessStyles } from './access.styles'

export default function RegisterOwnerFinalScreen() {
  const router = useRouter()
  const { setAuthSession } = useSessionDomain()
  const params = useLocalSearchParams<{
    clientType?: string
    fullName?: string
    email?: string
    phone?: string
    password?: string
    emailVerificationToken?: string
    propertyProfile?: string | string[]
    primaryInterest?: string | string[]
    priority?: string | string[]
  }>()
  const registrationClientType = getRegisterFinalClientType(params)
  const platformNotificationOptions = getRegisterPlatformNotificationOptions(registrationClientType)
  const [selection, setSelection] = useState<RegisterFinalSelection>({ notes: '' })
  const [showError, setShowError] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const toggleSelection = (field: 'preferredChannel' | 'platformNotification', value: string) => {
    setShowError(false)
    setSelection((current) => toggleRegisterFinalSelection(current, field, value))
  }

  const updateNotes = (value: string) => {
    setShowError(false)
    setSelection((current) => ({
      ...current,
      notes: value,
    }))
  }

  const handleFinish = async () => {
    if (!isRegisterFinalSelectionComplete(selection) || isSubmitting) {
      setShowError(true)
      if (!isSubmitting) {
        Alert.alert('Revisa tus preferencias', getRegisterFinalValidationErrors(selection).join('\n'))
      }
      return
    }

    setIsSubmitting(true)
    const finalParams = getRegisterFinalParams(params, selection)
    const result = await registerUserByClientType(
      {
        clientType: finalParams.clientType,
        fullName: finalParams.fullName,
        email: finalParams.email,
        phone: finalParams.phone,
        password: finalParams.password,
        emailVerificationToken: finalParams.emailVerificationToken,
        propertyProfile: finalParams.propertyProfile,
        primaryInterest: finalParams.primaryInterest,
        priority: finalParams.priority,
        preferredChannel: finalParams.preferredChannel,
        platformNotification: finalParams.platformNotification,
        registrationNotes: finalParams.registrationNotes,
      },
      setAuthSession,
    )
    setIsSubmitting(false)

    if (!result.success) {
      Alert.alert('No se pudo completar el registro', result.error)
      return
    }

    router.replace(getRegistrationHomeRoute(finalParams.clientType))
  }

  const isComplete = isRegisterFinalSelectionComplete(selection)

  return (
    <SafeAreaView style={registerOwnerFinalStyles.safeArea} edges={['left', 'right', 'bottom']}>
      <ScrollView contentContainerStyle={registerOwnerFinalStyles.scrollContent} showsVerticalScrollIndicator={false}>
          <TouchableOpacity
            style={registerOwnerAccessStyles.backButton}
            onPress={() => router.back()}
            activeOpacity={0.84}
            accessibilityRole="button"
            accessibilityLabel="Volver"
          >
            <ArrowLeft size={23} color="#064936" strokeWidth={1.8} />
          </TouchableOpacity>
        <View style={registerOwnerFinalStyles.main}>
          <View style={registerOwnerFinalStyles.top}>
            <View style={registerOwnerFinalStyles.logoWrap}>
              <LogoIRSPrincipal width={146} height={48} />
            </View>

            <View style={registerOwnerFinalStyles.progressRow}>
              <Text style={registerOwnerFinalStyles.progressLabel}>Paso 4 de 4</Text>
              <View style={registerOwnerFinalStyles.progressTrack}>
                <View style={registerOwnerFinalStyles.progressActive} />
              </View>
            </View>

            <View style={registerOwnerFinalStyles.headerCopy}>
              <Text style={registerOwnerFinalStyles.title}>Tu perfil tambien importa</Text>
              <Text style={registerOwnerFinalStyles.subtitle}>
                Queremos acompañarte con una experiencia clara, confiable y útil para tu propiead y patrimonio.
              </Text>
            </View>
          </View>

          <View style={registerOwnerFinalStyles.formArea}>
            <View style={registerOwnerFinalStyles.optionSection}>
              <Text style={registerOwnerFinalStyles.sectionTitle}>¿Cómo prefiere atender a tus prospectos?</Text>
              <View style={registerOwnerFinalStyles.chipsRow}>
                {registerPreferredChannelOptions.map((option) => (
                  <TouchableOpacity
                    key={option.id}
                    style={[
                      registerOwnerFinalStyles.chip,
                      selection.preferredChannel?.includes(option.id) && registerOwnerFinalStyles.chipSelected,
                    ]}
                    onPress={() => toggleSelection('preferredChannel', option.id)}
                    activeOpacity={0.84}
                  >
                    <Text style={registerOwnerFinalStyles.chipText}>{option.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={registerOwnerFinalStyles.optionSection}>
              <Text style={registerOwnerFinalStyles.sectionTitle}>¿En qué zonas puedes atender?</Text>
              <View style={registerOwnerFinalStyles.chipsRow}>
                {platformNotificationOptions.map((option) => (
                  <TouchableOpacity
                    key={option.id}
                    style={[
                      registerOwnerFinalStyles.chip,
                      selection.platformNotification?.includes(option.id) && registerOwnerFinalStyles.chipSelected,
                    ]}
                    onPress={() => toggleSelection('platformNotification', option.id)}
                    activeOpacity={0.84}
                  >
                    <Text style={registerOwnerFinalStyles.chipText}>{option.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          <View style={registerOwnerFinalStyles.notesSection}>
            <View style={registerOwnerFinalStyles.notesIntro}>
              <Text style={registerOwnerFinalStyles.notesTitle}>Cuentanos un poco mas de tu experiencia (opcional)</Text>
              <Text style={registerOwnerFinalStyles.notesSubtitle}>
                Ejemplo: Experiencias de ventas, proyecctos que has trabajado, disponibilidad, etc.
              </Text>
            </View>
            <View style={registerOwnerFinalStyles.notesBoxWrap}>
              <TextInput
                style={registerOwnerFinalStyles.notesBox}
                value={selection.notes}
                onChangeText={(value) => updateNotes(normalizeRegisterFinalNotes(value))}
                multiline
                maxLength={REGISTER_FINAL_NOTES_LIMIT}
              />
              <Text style={registerOwnerFinalStyles.counter}>
                {selection.notes.length}/{REGISTER_FINAL_NOTES_LIMIT}
              </Text>
            </View>

            <View style={registerOwnerFinalStyles.trustCard}>
              <View style={registerOwnerFinalStyles.trustDot} />
              <Text style={registerOwnerFinalStyles.trustText}>
                Tu perfil nos ayuda a organizar mejor los leads, citas y oportunidades de INICIO
              </Text>
            </View>
          </View>

          {showError ? (
            <Text style={registerOwnerFinalStyles.errorText}>
              Selecciona al menos un canal y una preferencia de notificaciones para finalizar.
            </Text>
          ) : null}

          <TouchableOpacity
            style={[
              registerOwnerFinalStyles.finishButton,
              (!isComplete || isSubmitting) && registerOwnerFinalStyles.finishButtonDisabled,
            ]}
            onPress={handleFinish}
            activeOpacity={0.84}
          >
            <Text style={registerOwnerFinalStyles.finishButtonText}>{isSubmitting ? 'Registrando...' : 'Finalizar registro'}</Text>
            <ArrowRight size={23} color="#FDFCF8" strokeWidth={1.7} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}
