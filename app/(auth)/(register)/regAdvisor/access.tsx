import { useState } from 'react'
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { usePathname, useRouter } from 'expo-router'
import { ArrowLeft, ArrowRight, Info, Lock, Mail, Phone, User } from 'lucide-react-native'

import LogoIRSPrincipal from '@/assets/logoIRSprincipal.svg'
import { PasswordTextInput } from '@/app/(auth)/shared/PasswordTextInput'
import {
  getInitialRegisterAccessFormData,
  getRegisterAccessErrorMessage,
  getRegisterExistingAccountConflict,
  getRegisterAccessParams,
  getRegisterAccessValidationErrors,
  getRegisterClientTypeFromRoute,
  isRegisterAccessFormValid,
} from "@/modules/auth/utils/registration/register-user-access";
import { type RegisterAccessField } from "@/modules/auth/types/registration";
import { requestRegisterVerificationCode } from "@/modules/auth/services/registration/register-user-verification";
import { registerOwnerAccessStyles } from './access.styles'
export default function RegisterOwnerAccessScreen() {
  const router = useRouter()
  const pathname = usePathname()
  const [formData, setFormData] = useState(getInitialRegisterAccessFormData)
  const [showError, setShowError] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const updateField = (field: RegisterAccessField, value: string) => {
    setShowError(false)
    setFormData((current) => ({
      ...current,
      [field]: value,
    }))
  }

  const handleContinue = async () => {
    if (!isRegisterAccessFormValid(formData) || isSubmitting) {
      setShowError(true)
      if (!isSubmitting) {
        Alert.alert('Revisa tus datos', getRegisterAccessValidationErrors(formData).join('\n'))
      }
      return
    }

    const nextParams = getRegisterAccessParams(formData, getRegisterClientTypeFromRoute(pathname))
    setIsSubmitting(true)
    try {
      await requestRegisterVerificationCode(nextParams)
      router.push({
        pathname: '/regAdvisor/verify',
        params: nextParams,
      })
    } catch (error) {
      const conflictField = getRegisterExistingAccountConflict(error)

      if (conflictField) {
        Alert.alert(
          conflictField === 'email' ? 'Este correo ya esta registrado' : 'Este telefono ya esta registrado',
          conflictField === 'email'
            ? 'Ya existe una cuenta con este correo. Puedes iniciar sesion o usar otro correo para registrarte.'
            : 'Ya existe una cuenta con este telefono. Puedes iniciar sesion o usar otro telefono para registrarte.',
          [
            {
              text: conflictField === 'email' ? 'Usar otro correo' : 'Usar otro telefono',
              style: 'cancel',
              onPress: () => updateField(conflictField, ''),
            },
            {
              text: 'Iniciar sesion',
              onPress: () => router.replace('/login/login' as never),
            },
          ],
        )
        return
      }

      Alert.alert('No se pudo enviar el codigo', getRegisterAccessErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  const isValid = isRegisterAccessFormValid(formData)

  return (
    <SafeAreaView style={registerOwnerAccessStyles.safeArea} edges={['left', 'right', 'bottom']}>
      <TouchableOpacity
        style={registerOwnerAccessStyles.backButton}
        onPress={() => router.back()}
        activeOpacity={0.84}
        accessibilityRole="button"
        accessibilityLabel="Volver"
      >
        <ArrowLeft size={23} color="#064936" strokeWidth={1.8} />
      </TouchableOpacity>

      <KeyboardAvoidingView
        style={registerOwnerAccessStyles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={registerOwnerAccessStyles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={registerOwnerAccessStyles.main}>
            <View style={registerOwnerAccessStyles.topSection}>
              <View style={registerOwnerAccessStyles.logoWrap}>
                <LogoIRSPrincipal width={146} height={48} />
              </View>

              <View style={registerOwnerAccessStyles.progressRow}>
                <Text style={registerOwnerAccessStyles.progressLabel}>Paso 1 de 6</Text>
                <View style={registerOwnerAccessStyles.progressTrack}>
                  <View style={registerOwnerAccessStyles.progressActive} />
                </View>
              </View>

              <View style={registerOwnerAccessStyles.header}>
                <Text style={registerOwnerAccessStyles.title}>Crea tu acceso</Text>
                <Text style={registerOwnerAccessStyles.subtitle}>
                  Ingresa tu informacion para activar tu perfil de asesor INICIO REAL ESTATE
                </Text>
              </View>

              <View style={registerOwnerAccessStyles.form}>
                <View style={registerOwnerAccessStyles.inputShell}>
                  <View style={registerOwnerAccessStyles.inputIcon}>
                    <User size={20} color="#697b74" strokeWidth={1.7} />
                  </View>
                  <TextInput
                    style={registerOwnerAccessStyles.input}
                    placeholder="Nombre completo"
                    placeholderTextColor="#697b74"
                    value={formData.fullName}
                    onChangeText={(value) => updateField('fullName', value)}
                    autoCapitalize="words"
                    autoCorrect={false}
                  />
                </View>

                <View style={registerOwnerAccessStyles.inputShell}>
                  <View style={registerOwnerAccessStyles.inputIcon}>
                    <Mail size={18} color="#697b74" strokeWidth={1.8} />
                  </View>
                  <TextInput
                    style={registerOwnerAccessStyles.input}
                    placeholder="Correo Electronico Registrado"
                    placeholderTextColor="#697b74"
                    value={formData.email}
                    onChangeText={(value) => updateField('email', value)}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    textContentType="emailAddress"
                  />
                </View>

                <View style={registerOwnerAccessStyles.inputShell}>
                  <View style={registerOwnerAccessStyles.inputIcon}>
                    <Phone size={20} color="#697b74" strokeWidth={1.8} />
                  </View>
                  <TextInput
                    style={registerOwnerAccessStyles.input}
                    placeholder="Telefono o Whatsapp"
                    placeholderTextColor="#697b74"
                    value={formData.phone}
                    onChangeText={(value) => updateField('phone', value)}
                    keyboardType="phone-pad"
                    textContentType="telephoneNumber"
                  />
                </View>

                <View style={registerOwnerAccessStyles.inputShell}>
                  <View style={registerOwnerAccessStyles.inputIcon}>
                    <Lock size={20} color="#697b74" strokeWidth={1.8} />
                  </View>
                  <PasswordTextInput
                    style={[registerOwnerAccessStyles.input, registerOwnerAccessStyles.passwordInput]}
                    placeholder="Crea una contraseña"
                    placeholderTextColor="#697b74"
                    value={formData.password}
                    onChangeText={(value) => updateField('password', value)}
                    iconColor="#9aa9a1"
                    toggleStyle={registerOwnerAccessStyles.passwordToggle}
                    textContentType="password"
                  />
                </View>
              </View>
            </View>

            <View style={registerOwnerAccessStyles.infoCard}>
              <Info size={25} color="#c2824b" strokeWidth={1.8} />
              <Text style={registerOwnerAccessStyles.infoText}>
                Tu acceso sera exclusivo a tu perfil de propietario.
              </Text>
            </View>

            {showError ? (
              <Text style={registerOwnerAccessStyles.errorText}>
                Completa todos los campos con informacion valida para continuar.
              </Text>
            ) : null}

            <TouchableOpacity
              style={[
                registerOwnerAccessStyles.continueButton,
                (!isValid || isSubmitting) && registerOwnerAccessStyles.continueButtonDisabled,
              ]}
              onPress={handleContinue}
              activeOpacity={0.84}
              >
                <Text style={registerOwnerAccessStyles.continueButtonText}>{isSubmitting ? 'Enviando...' : 'Continuar'}</Text>
              <ArrowRight
                style={registerOwnerAccessStyles.continueButtonIcon}
                size={23}
                color="#cfa84f"
                strokeWidth={1.7}
              />
              </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

