import { FilterChip } from "@/components/FilterChip";
import { generalColors } from "@/theme";
import { LeadChoiceField } from "./LeadPrincipalScreen/LeadChoiceField";
import { useEffect, useState, type ReactNode } from "react";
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
import {
  CalendarDays,
  ChevronDown,
  ChevronRight,
  ChevronUp,
} from "lucide-react-native";
import { styles } from "./styles/LeadCreateModal.styles";
import type { LeadV2CreateForm } from "@/modules/users/leads/types";
import { AppModal } from "@/components/AppModal";
import { AppointmentDuplicateScreen } from "@/modules/users/main/components/AppointmentDuplicateScreen";
import type { DuplicateCheckResult, DuplicateLeadCandidate } from "@/lib/api";
import { LEAD_TRACKING_STATUSES } from "@/modules/users/leads/constants/lead-tracking-statuses";
import { LEAD_ORIGINS } from "@/modules/users/leads/constants/lead-origins";
const leadOperationOptions = [
  { label: "Renta", value: "rent", color: generalColors.rentColor },
  { label: "Venta", value: "sale", color: generalColors.saleColor },
] as const;

export type LeadFormValues = Omit<LeadV2CreateForm, "status" | "origin"> & {
  status: string;
  origin: string;
};

type LeadFormModalProps = {
  title: string;
  subtitle?: string;
  submitLabel: string;
  isFormValid: boolean;
  optionalFields?: ReactNode;
  propertySelectionEnabled?: boolean;
  propertyName?: string;
  allowClearProperty?: boolean;
  allowClearLastContact?: boolean;
  duplicateCheck?: DuplicateCheckResult | null;
  onEdit?: () => void;
  onConfirmDuplicate?: () => void;
  onUseDuplicateLead?: (candidate: DuplicateLeadCandidate) => void;
  error: string | null;
  form: LeadFormValues;
  isSubmitting: boolean;
  onBack?: () => void;
  onClose: () => void;
  onSubmit: () => void;
  onUpdateField: (field: keyof LeadFormValues, value: string) => void;
  visible: boolean;
};

export function LeadFormModal({
  title,
  subtitle,
  submitLabel,
  isFormValid,
  optionalFields,
  propertySelectionEnabled = true,
  propertyName,
  allowClearProperty = true,
  allowClearLastContact = false,
  duplicateCheck,
  onEdit,
  onConfirmDuplicate,
  onUseDuplicateLead,
  error,
  form,
  isSubmitting,
  onBack,
  onClose,
  onSubmit,
  onUpdateField,
  visible,
}: LeadFormModalProps) {
  const [isPropertySelectorOpen, setIsPropertySelectorOpen] = useState(false);
  const [isOptionalExpanded, setIsOptionalExpanded] = useState(false);
  const {
    filteredAppointmentPropertyOptions,
    isCatalogLoading,
    error: propertiesError,
  } = useAppointmentProperties(
    form.operation,
    visible && isOptionalExpanded && propertySelectionEnabled,
  );
  const selectedProperty = filteredAppointmentPropertyOptions.find(
    (property) => property.id === form.propertyOfInterestId,
  );

  useEffect(() => {
    if (!visible) {
      setIsPropertySelectorOpen(false);
      setIsOptionalExpanded(false);
    }
  }, [visible]);

  useEffect(() => {
    if (duplicateCheck) {
      Keyboard.dismiss();
      setIsPropertySelectorOpen(false);
    }
  }, [duplicateCheck]);

  const handleClose = () => {
    if (isSubmitting) return;
    Keyboard.dismiss();
    onClose();
  };

  return (
    <AppModal
      visible={visible}
      onClose={handleClose}
      closeDisabled={isSubmitting}
      title={
        duplicateCheck
          ? "Posibles coincidencias"
          : isPropertySelectorOpen
            ? "Seleccionar propiedad"
            : title
      }
      subtitle={duplicateCheck || isPropertySelectorOpen ? undefined : subtitle}
      animationType="slide"
      showCloseButton={!isPropertySelectorOpen}
      onBack={
        duplicateCheck
          ? () => {
              if (!isSubmitting) onEdit?.();
            }
          : isPropertySelectorOpen
            ? () => setIsPropertySelectorOpen(false)
            : isSubmitting
              ? undefined
              : onBack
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
              disabled={isSubmitting}
              activeOpacity={0.85}
              accessibilityRole="button"
            >
              <Text style={styles.cancelLeadButtonText}>
                {duplicateCheck ? "Editar datos" : "Cancelar"}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.createLeadButton,
                ((!duplicateCheck && !isFormValid) || isSubmitting) &&
                  styles.createLeadButtonDisabled,
              ]}
              activeOpacity={0.85}
              disabled={isSubmitting || (!duplicateCheck && !isFormValid)}
              onPress={duplicateCheck ? onConfirmDuplicate : onSubmit}
            >
              <Text style={styles.createLeadButtonText}>
                {isSubmitting
                  ? "Guardando..."
                  : duplicateCheck
                    ? "Omitir y crear nuevo"
                    : submitLabel}
              </Text>
            </TouchableOpacity>
          </View>
        )
      }
    >
      {duplicateCheck ? (
        <>
          {error ? <Text style={styles.modalErrorText}>{error}</Text> : null}
          <AppointmentDuplicateScreen
            candidates={duplicateCheck.candidates}
            isProcessing={isSubmitting}
            onUseDuplicateLead={(candidate) => onUseDuplicateLead?.(candidate)}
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
                disabled={isSubmitting}
                onPress={() => onUpdateField("operation", option.value)}
              />
            ))}
          </View>

          <View>
            <LeadFormField
              label="Nombre completo"
              placeholder="Agregar nombre completo"
              editable={!isSubmitting}
              value={form.fullName}
              onChangeText={(value) => onUpdateField("fullName", value)}
            />
            <View style={styles.choiceRow}>
              <LeadChoiceField
                label="Estatus del lead"
                options={LEAD_TRACKING_STATUSES}
                value={form.status}
                disabled={isSubmitting}
                onSelect={(value) => onUpdateField("status", value)}
              />
              <LeadChoiceField
                label="Origen"
                options={[...new Set([...LEAD_ORIGINS, form.origin])].filter(
                  Boolean,
                )}
                value={form.origin}
                disabled={isSubmitting}
                onSelect={(value) => onUpdateField("origin", value)}
              />
            </View>
          </View>

          <View>
            <LeadFormField
              label="Teléfono"
              placeholder="Número de teléfono"
              editable={!isSubmitting}
              value={form.phone}
              onChangeText={(value) => onUpdateField("phone", value)}
              keyboardType="phone-pad"
            />
            <LeadFormField
              label="Correo"
              placeholder="correo@ejemplo.com"
              editable={!isSubmitting}
              value={form.email}
              onChangeText={(value) => onUpdateField("email", value)}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <LeadLastContactDateField
              disabled={isSubmitting}
              clearable={allowClearLastContact}
              value={form.lastContactDate}
              onChange={(value) => onUpdateField("lastContactDate", value)}
            />
          </View>

          <TouchableOpacity
            style={styles.optionalToggle}
            onPress={() => setIsOptionalExpanded((expanded) => !expanded)}
            disabled={isSubmitting}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="Opcionales"
            accessibilityState={{
              expanded: isOptionalExpanded,
              disabled: isSubmitting,
            }}
          >
            <View style={styles.propertyPickerCopy}>
              <Text style={styles.optionalTitle}>Opcionales</Text>
              <Text style={styles.optionalHint}>
                Agrega más información del lead
              </Text>
            </View>
            {isOptionalExpanded ? (
              <ChevronUp size={20} color="#3d5a40" />
            ) : (
              <ChevronDown size={20} color="#3d5a40" />
            )}
          </TouchableOpacity>

          {isOptionalExpanded ? (
            <View style={styles.optionalFields}>
              {(
                [
                  ["prototipe", "Prototipo", "Modelo o prototipo de interés"],
                  ["interestZone", "Zona de interés", "Zona o colonia"],
                  [
                    "interestDevelopment",
                    "Desarrollo de interés",
                    "Nombre del desarrollo",
                  ],
                  ["nationality", "Nacionalidad", "Nacionalidad del lead"],
                ] as const
              ).map(([field, label, placeholder]) => (
                <LeadFormField
                  key={field}
                  label={label}
                  placeholder={placeholder}
                  value={form[field]}
                  onChangeText={(value) => onUpdateField(field, value)}
                  editable={!isSubmitting}
                />
              ))}
              <View style={styles.choiceRow}>
                <View style={styles.choiceField}>
                  <LeadFormField
                    label="Presupuesto mínimo"
                    placeholder="0"
                    value={form.minimumBudget}
                    keyboardType="numeric"
                    editable={!isSubmitting}
                    onChangeText={(value) =>
                      onUpdateField("minimumBudget", value)
                    }
                  />
                </View>
                <View style={styles.choiceField}>
                  <LeadFormField
                    label="Presupuesto máximo"
                    placeholder="0"
                    value={form.maxinumBudget}
                    keyboardType="numeric"
                    editable={!isSubmitting}
                    onChangeText={(value) =>
                      onUpdateField("maxinumBudget", value)
                    }
                  />
                </View>
              </View>
              <LeadFormField
                label="Edad"
                placeholder="Edad del lead"
                value={form.age}
                keyboardType="numeric"
                editable={!isSubmitting}
                onChangeText={(value) => onUpdateField("age", value)}
              />
              <LeadDateField
                label="Fecha de nacimiento"
                value={form.birthDate}
                maximumDate={new Date()}
                clearable
                disabled={isSubmitting}
                onChange={(value) => onUpdateField("birthDate", value)}
              />
              <LeadDateField
                label="Fecha de primer contacto"
                value={form.firstContact}
                maximumDate={new Date()}
                clearable
                disabled={isSubmitting}
                onChange={(value) => onUpdateField("firstContact", value)}
              />
              <LeadDateField
                label="Fecha de inicio"
                value={form.startDate}
                clearable
                disabled={isSubmitting}
                onChange={(value) => onUpdateField("startDate", value)}
              />
              {optionalFields}
              <View>
                <Text style={styles.formLabel}>
                  Propiedad de interés (opcional)
                </Text>
                {propertySelectionEnabled ? (
                  <TouchableOpacity
                    style={styles.choiceButton}
                    activeOpacity={0.85}
                    disabled={isSubmitting}
                    accessibilityRole="button"
                    accessibilityLabel="Seleccionar propiedad de interés"
                    onPress={() => {
                      Keyboard.dismiss();
                      setIsPropertySelectorOpen(true);
                    }}
                  >
                    <View style={styles.propertyPickerCopy}>
                      <Text
                        style={styles.propertySelectionTitle}
                        numberOfLines={1}
                      >
                        {selectedProperty
                          ? getPropertyDisplayName(selectedProperty)
                          : (form.propertyOfInterestId && propertyName) || "Escoger propiedad"}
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
                ) : (
                  <View style={styles.choiceButton}>
                    <Text style={styles.propertySelectionTitle}>
                      {propertyName || "Sin propiedad registrada"}
                    </Text>
                  </View>
                )}
                {propertySelectionEnabled && allowClearProperty && form.propertyOfInterestId ? (
                  <TouchableOpacity
                    accessibilityRole="button"
                    disabled={isSubmitting}
                    onPress={() => onUpdateField("propertyOfInterestId", "")}
                    style={styles.clearOptionalButton}
                  >
                    <Text style={styles.clearOptionalText}>
                      Quitar propiedad
                    </Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            </View>
          ) : null}

          {error ? <Text style={styles.modalErrorText}>{error}</Text> : null}
        </KeyboardAwareScrollView>
      )}
    </AppModal>
  );
}

export function LeadLastContactDateField({
  disabled = false,
  clearable = false,
  onChange,
  value,
}: {
  disabled?: boolean;
  clearable?: boolean;
  onChange: (value: string) => void;
  value: string;
}) {
  return (
    <LeadDateField
      label="Fecha de último contacto"
      value={value}
      onChange={onChange}
      maximumDate={new Date()}
      disabled={disabled}
      clearable={clearable}
    />
  );
}

export function LeadDateField({
  label,
  onChange,
  value,
  maximumDate,
  clearable = false,
  disabled = false,
}: {
  label: string;
  onChange: (value: string) => void;
  value: string;
  maximumDate?: Date;
  clearable?: boolean;
  disabled?: boolean;
}) {
  const [isPickerVisible, setIsPickerVisible] = useState(false);
  const pickerDate = value ? new Date(value) : new Date();

  const handleChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    if (disabled) return;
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
      <Text style={styles.formLabel}>{label}</Text>
      <TouchableOpacity
        style={styles.dateSelectButton}
        activeOpacity={0.85}
        onPress={() => setIsPickerVisible(true)}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={label}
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
      {clearable && value ? (
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={`Quitar ${label.toLowerCase()}`}
          disabled={disabled}
          style={styles.clearOptionalButton}
          onPress={() => {
            onChange("");
            setIsPickerVisible(false);
          }}
        >
          <Text style={styles.clearOptionalText}>Quitar fecha</Text>
        </TouchableOpacity>
      ) : null}
      {isPickerVisible && !disabled ? (
        <DateTimePicker
          value={pickerDate}
          mode="date"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          maximumDate={maximumDate}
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
  editable = true,
}: {
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  keyboardType?: "default" | "email-address" | "numeric" | "phone-pad";
  label: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  value: string;
  editable?: boolean;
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
        editable={editable}
      />
    </View>
  );
}
