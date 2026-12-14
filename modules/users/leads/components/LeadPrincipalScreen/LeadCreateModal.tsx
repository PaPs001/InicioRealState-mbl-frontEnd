import { FilterChip } from "@/components/FilterChip";
import { generalColors } from "@/theme";
import { LeadChoiceField } from "./LeadChoiceField";
import { useEffect, useState } from "react";
import { useAppointmentProperties } from "@/modules/users/main/hooks/useAppointmentProperties";
import { AppointmentPropertySelector } from "@/modules/users/main/components/appointments/AppointmentPropertySelector";
import { getPropertyDisplayName } from "@/modules/users/main/utils/dashboard-formatters";
import {
  Keyboard,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import DateTimePicker, {
  type DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { CalendarDays, ChevronRight } from "lucide-react-native";
import { styles } from "../styles/LeadCreateModal.styles";
import {
  isLeadV2CreateFormValid,
  type LeadV2CreateForm,
} from "@/modules/users/leads/types";
import { AppModal } from "@/components/AppModal";
import { AppointmentDuplicateScreen } from "@/modules/users/main/components/AppointmentDuplicateScreen";
import type { DuplicateCheckResult, DuplicateLeadCandidate } from "@/lib/api";
import { LEAD_TRACKING_STATUSES } from "@/modules/users/leads/constants/lead-tracking-statuses";
import { LEAD_ORIGINS } from "@/modules/users/leads/constants/lead-origins";
const leadOperationOptions = [
  { label: "Renta", value: "renta", color: generalColors.rentColor },
  { label: "Venta", value: "venta", color: generalColors.saleColor },
] as const;

type LeadCreateModalProps = {
  duplicateCheck: DuplicateCheckResult | null;
  onEdit: () => void;
  onConfirmDuplicate: () => void;
  onUseDuplicateLead: (candidate: DuplicateLeadCandidate) => void;
  createError: string | null;
  form: LeadV2CreateForm;
  isCreating: boolean;
  onClose: () => void;
  onSubmit: () => void;
  onUpdateField: (field: keyof LeadV2CreateForm, value: string) => void;
  visible: boolean;
};

export function LeadCreateModal({
  duplicateCheck,
  onEdit,
  onConfirmDuplicate,
  onUseDuplicateLead,
  createError,
  form,
  isCreating,
  onClose,
  onSubmit,
  onUpdateField,
  visible,
}: LeadCreateModalProps) {
  const isFormValid = isLeadV2CreateFormValid(form);
  const [isPropertySelectorOpen, setIsPropertySelectorOpen] = useState(false);
  const {
    filteredAppointmentPropertyOptions,
    isCatalogLoading,
    error: propertiesError,
  } = useAppointmentProperties(form.operation, visible);
  const selectedProperty = filteredAppointmentPropertyOptions.find(
    (property) => property.id === form.propertyOfInterestId,
  );

  useEffect(() => {
    if (!visible) setIsPropertySelectorOpen(false);
  }, [visible]);

  useEffect(() => {
    if (duplicateCheck) {
      Keyboard.dismiss();
      setIsPropertySelectorOpen(false);
    }
  }, [duplicateCheck]);

  const handleClose = () => {
    if (isCreating) return;
    Keyboard.dismiss();
    onClose();
  };

  return (
    <AppModal
      visible={visible}
      onClose={handleClose}
      closeDisabled={isCreating}
      title={
        duplicateCheck ? "Posibles coincidencias" : isPropertySelectorOpen ? "Seleccionar propiedad" : "Agregar Nuevo Lead"
      }
      subtitle={
        duplicateCheck || isPropertySelectorOpen ? undefined : "Creacion de lead de renta o venta"
      }
      animationType="slide"
      showCloseButton={!isPropertySelectorOpen}
      onBack={
        duplicateCheck ? () => { if (!isCreating) onEdit(); } : isPropertySelectorOpen
          ? () => setIsPropertySelectorOpen(false)
          : undefined
      }
      position="center"
      size="fullscreen"
      containerStyle={styles.createModalContainer}
      contentStyle={styles.createModalContent}
      footer={
        isPropertySelectorOpen ? undefined : (
          <View style={styles.footerButtons}>
            <TouchableOpacity
              style={styles.cancelLeadButton}
              onPress={duplicateCheck ? onEdit : handleClose}
              disabled={isCreating}
              activeOpacity={0.85}
              accessibilityRole="button"
            >
              <Text style={styles.cancelLeadButtonText}>{duplicateCheck ? "Editar datos" : "Cancelar"}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.createLeadButton,
                ((!duplicateCheck && !isFormValid) || isCreating) && styles.createLeadButtonDisabled,
              ]}
              activeOpacity={0.85}
              disabled={isCreating || (!duplicateCheck && !isFormValid)}
              onPress={duplicateCheck ? onConfirmDuplicate : onSubmit}
            >
              <Text style={styles.createLeadButtonText}>
                {isCreating ? "Guardando..." : duplicateCheck ? "Omitir y crear nuevo" : "Guardar lead"}
              </Text>
            </TouchableOpacity>
          </View>
        )
      }
    >
      {duplicateCheck ? (
        <>
          {createError ? <Text style={styles.modalErrorText}>{createError}</Text> : null}
          <AppointmentDuplicateScreen
            candidates={duplicateCheck.candidates}
            isProcessing={isCreating}
            onUseDuplicateLead={onUseDuplicateLead}
          />
        </>
      ) : isPropertySelectorOpen ? (
        <AppointmentPropertySelector
          appointmentPropertyOptions={filteredAppointmentPropertyOptions}
          selectedPropertyId={form.propertyOfInterestId}
          isCatalogLoading={isCatalogLoading}
          propertiesError={propertiesError}
          onSelectProperty={(property) => {
            onUpdateField("propertyOfInterestId", property.id);
            setIsPropertySelectorOpen(false);
          }}
        />
      ) : (
        <KeyboardAwareScrollView
          enableOnAndroid
          enableAutomaticScroll
          enableResetScrollToCoords={false}
          extraHeight={90}
          extraScrollHeight={0}
          bounces={false}
          overScrollMode="never"
          style={styles.formScroll}
          contentContainerStyle={styles.formSections}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.operationRow}>
            {leadOperationOptions.map((option) => (
              <FilterChip
                key={option.value}
                label={option.label}
                active={form.operation === option.value}
                activeColor={option.color}
                disabled={isCreating}
                onPress={() => onUpdateField("operation", option.value)}
              />
            ))}
          </View>

          <View>
            <LeadFormField
              label="Nombre completo"
              placeholder="Agregar nombre completo"
              value={form.fullName}
              onChangeText={(value) => onUpdateField("fullName", value)}
            />
            <View style={styles.choiceRow}>
              <LeadChoiceField
                label="Estatus del lead"
                options={LEAD_TRACKING_STATUSES}
                value={form.status}
                disabled={isCreating}
                onSelect={(value) => onUpdateField("status", value)}
              />
              <LeadChoiceField
                label="Origen"
                options={LEAD_ORIGINS}
                value={form.origin}
                disabled={isCreating}
                onSelect={(value) => onUpdateField("origin", value)}
              />
            </View>
          </View>

          <View>
            <LeadFormField
              label="Teléfono"
              placeholder="Número de teléfono"
              value={form.phone}
              onChangeText={(value) => onUpdateField("phone", value)}
              keyboardType="phone-pad"
            />
            <LeadFormField
              label="Correo"
              placeholder="correo@ejemplo.com"
              value={form.email}
              onChangeText={(value) => onUpdateField("email", value)}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <LeadLastContactDateField
              value={form.lastContactDate}
              onChange={(value) => onUpdateField("lastContactDate", value)}
            />
          </View>

          <View>
            <Text style={styles.formLabel}>
              Propiedad de interés (opcional)
            </Text>
            <TouchableOpacity
              style={styles.choiceButton}
              activeOpacity={0.85}
              disabled={isCreating}
              accessibilityRole="button"
              accessibilityLabel="Seleccionar propiedad de interés"
              onPress={() => {
                Keyboard.dismiss();
                setIsPropertySelectorOpen(true);
              }}
            >
              <View style={styles.propertyPickerCopy}>
                <Text style={styles.propertySelectionTitle} numberOfLines={1}>
                  {selectedProperty
                    ? getPropertyDisplayName(selectedProperty)
                    : "Escoger propiedad"}
                </Text>
                <Text style={styles.propertyPickerMeta} numberOfLines={1}>
                  {isCatalogLoading
                    ? "Cargando propiedades..."
                    : propertiesError ||
                      selectedProperty?.address ||
                      `${filteredAppointmentPropertyOptions.length} propiedades disponibles`}
                </Text>
              </View>
              <ChevronRight size={17} color="#3d5a40" />
            </TouchableOpacity>
          </View>

          {createError ? (
            <Text style={styles.modalErrorText}>{createError}</Text>
          ) : null}
        </KeyboardAwareScrollView>
      )}
    </AppModal>
  );
}

export function LeadLastContactDateField({
  onChange,
  value,
}: {
  onChange: (value: string) => void;
  value: string;
}) {
  const [isPickerVisible, setIsPickerVisible] = useState(false);
  const pickerDate = value ? new Date(value) : new Date();

  const handleChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    if (event.type === "dismissed") {
      setIsPickerVisible(false);
      return;
    }

    if (selectedDate) {
      onChange(selectedDate.toISOString());
    }

    if (Platform.OS !== "ios") setIsPickerVisible(false);
  };

  return (
    <View style={styles.formField}>
      <Text style={styles.formLabel}>Fecha de último contacto</Text>
      <TouchableOpacity
        style={styles.dateSelectButton}
        activeOpacity={0.85}
        onPress={() => setIsPickerVisible(true)}
      >
        <CalendarDays size={17} color="#0f362b" />
        <Text
          style={[
            styles.dateSelectText,
            !value && styles.dateSelectPlaceholder,
          ]}
          numberOfLines={1}
        >
          {value ? formatLeadDate(value) : "Seleccionar fecha"}
        </Text>
      </TouchableOpacity>
      {isPickerVisible ? (
        <DateTimePicker
          value={pickerDate}
          mode="date"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          maximumDate={new Date()}
          onChange={handleChange}
        />
      ) : null}
    </View>
  );
}

function formatLeadDate(value: string) {
  return new Intl.DateTimeFormat("es-MX", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(value));
}

export function LeadOptionField({
  label,
  onSelect,
  options,
  selectedValue,
}: {
  label: string;
  onSelect: (value: string) => void;
  options: readonly { label: string; value: string }[];
  selectedValue: string;
}) {
  return (
    <View style={styles.formField}>
      <Text style={styles.formLabel}>{label}</Text>
      <View style={styles.formOptionGrid}>
        {options.map((option) => {
          const isSelected = selectedValue === option.value;

          return (
            <TouchableOpacity
              key={option.value}
              style={[
                styles.formOptionButton,
                isSelected && styles.formOptionButtonActive,
              ]}
              activeOpacity={0.85}
              onPress={() => onSelect(option.value)}
            >
              <Text
                style={[
                  styles.formOptionText,
                  isSelected && styles.formOptionTextActive,
                ]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.82}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

export function LeadFormField({
  autoCapitalize,
  keyboardType,
  label,
  onChangeText,
  placeholder,
  value,
}: {
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  keyboardType?: "default" | "email-address" | "numeric" | "phone-pad";
  label: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  value: string;
}) {
  return (
    <View style={styles.formField}>
      <Text style={styles.formLabel}>{label}</Text>
      <TextInput
        style={styles.formInput}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#8d8d8d"
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
      />
    </View>
  );
}
