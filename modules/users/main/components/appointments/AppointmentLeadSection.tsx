import { useState } from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";
import { ChevronRight } from "lucide-react-native";
import { FilterChip } from "@/components/FilterChip";
import type { AppointmentLeadOption } from "@/modules/users/leads/types/leads.model";
import {
  LEAD_TRACKING_STATUSES,
  type LeadTrackingStatus,
} from "@/modules/users/leads/constants/lead-tracking-statuses";
import { styles } from "../styles/appointmentCreateModal.style";

type AppointmentLeadSectionProps = {
  appointmentLeadMode: "existing" | "provisional";
  availableLeadCount: number;
  selectionColor: string;
  isLeadsLoading: boolean;
  isCreatingAppointment: boolean;
  selectedAppointmentLead?: AppointmentLeadOption;
  provisionalLead: {
    fullName: string;
    phone: string;
    email: string;
    status: LeadTrackingStatus;
  };
  onLeadModeChange: (mode: "existing" | "provisional") => void;
  onOpenLeadSelector: () => void;
  onUpdateProvisionalLead: (
    field: "fullName" | "phone" | "email" | "status",
    value: string,
  ) => void;
};

export function AppointmentLeadSection({
  appointmentLeadMode,
  availableLeadCount,
  selectionColor,
  isLeadsLoading,
  isCreatingAppointment,
  selectedAppointmentLead,
  provisionalLead,
  onLeadModeChange,
  onOpenLeadSelector,
  onUpdateProvisionalLead,
}: AppointmentLeadSectionProps) {
  const [isLeadStatusSelectorOpen, setIsLeadStatusSelectorOpen] = useState(false);

  return (
    <View style={styles.relatedLeadSection}>
      <Text style={styles.calendarLabel}>Lead relacionado</Text>
      <View style={styles.appointmentModeRow}>
        <FilterChip
          label="Lead Existente"
          active={appointmentLeadMode === "existing"}
          activeColor={selectionColor}
          onPress={() => onLeadModeChange("existing")}
        />
        <FilterChip
          label="Nuevo lead"
          active={appointmentLeadMode === "provisional"}
          activeColor={selectionColor}
          onPress={() => onLeadModeChange("provisional")}
        />
      </View>

      {appointmentLeadMode === "existing" ? (
        <TouchableOpacity
          style={styles.appointmentPickerButton}
          onPress={onOpenLeadSelector}
          activeOpacity={0.85}
        >
          <View style={styles.appointmentPickerCopy}>
            <Text
              style={styles.appointmentPickerTitle}
              numberOfLines={1}
            >
              {selectedAppointmentLead?.name || "Escoger lead"}
            </Text>
            <Text
              style={styles.appointmentPickerMeta}
              numberOfLines={1}
            >
              {isLeadsLoading
                ? "Cargando leads..."
                : selectedAppointmentLead
                  ? selectedAppointmentLead.phone ||
                    selectedAppointmentLead.status
                  : `${availableLeadCount} leads disponibles`}
            </Text>
          </View>
          <ChevronRight size={17} color="#3d5a40" />
        </TouchableOpacity>
      ) : (
        <View style={styles.appointmentProvisionalFields}>
          <View style={styles.informationSection}>
            <Text style={styles.informationText}>
              Estatus del lead
            </Text>
            <TouchableOpacity
              style={styles.appointmentPickerButton}
              activeOpacity={0.85}
              disabled={isCreatingAppointment}
              accessibilityRole="button"
              accessibilityLabel="Seleccionar estatus del lead"
              accessibilityState={{
                expanded: isLeadStatusSelectorOpen,
              }}
              onPress={() =>
                setIsLeadStatusSelectorOpen((open) => !open)
              }
            >
              <Text style={styles.appointmentPickerTitle}>
                {provisionalLead.status}
              </Text>
              <ChevronRight size={17} color="#3d5a40" />
            </TouchableOpacity>
            {isLeadStatusSelectorOpen
              ? LEAD_TRACKING_STATUSES.map((status) => (
                  <TouchableOpacity
                    key={status}
                    style={styles.appointmentPickerButton}
                    activeOpacity={0.85}
                    disabled={isCreatingAppointment}
                    accessibilityRole="radio"
                    accessibilityState={{
                      selected: provisionalLead.status === status,
                    }}
                    onPress={() => {
                      onUpdateProvisionalLead("status", status);
                      setIsLeadStatusSelectorOpen(false);
                    }}
                  >
                    <Text style={styles.appointmentPickerTitle}>
                      {status}
                    </Text>
                    {provisionalLead.status === status ? (
                      <Text style={styles.appointmentPickerMeta}>
                        Seleccionado
                      </Text>
                    ) : null}
                  </TouchableOpacity>
                ))
              : null}
          </View>
          <View style={styles.informationSection}>
            <Text style={styles.informationText}>
              Nombre completo del lead
            </Text>
            <TextInput
              style={styles.calendarTestInput}
              value={provisionalLead.fullName}
              onChangeText={(value) =>
                onUpdateProvisionalLead("fullName", value)
              }
              placeholderTextColor="#8d8d8d"
            />
          </View>
          <View style={styles.informationSection}>
            <Text style={styles.informationText}>
              Numero de Telefono (opcional)
            </Text>
            <TextInput
              style={styles.calendarTestInput}
              value={provisionalLead.phone}
              onChangeText={(value) =>
                onUpdateProvisionalLead("phone", value)
              }
              placeholderTextColor="#8d8d8d"
              keyboardType="phone-pad"
            />
          </View>
          <View style={styles.informationSection}>
            <Text style={styles.informationText}>
              Cuenta de correo electronico (opcional)
            </Text>
            <TextInput
              style={styles.calendarTestInput}
              value={provisionalLead.email}
              onChangeText={(value) =>
                onUpdateProvisionalLead("email", value)
              }
              placeholderTextColor="#8d8d8d"
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>
        </View>
      )}
    </View>
  );
}
