import { Pressable, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { ChevronRight } from "lucide-react-native";
import type { DatePropertyCard } from "@/modules/users/properties/types/property";
import type { AppointmentLeadOption } from "@/modules/users/leads/types/leads.model";
import { getPropertyDisplayName } from "../../utils/dashboard-formatters";
import { styles } from "../styles/appointmentCreateModal.style";

type AppointmentLeadSelectorProps = {
  appointmentLeadOptions: AppointmentLeadOption[];
  appointmentPropertyOptions: DatePropertyCard[];
  selectedLeadId?: string | null;
  isLeadsLoading: boolean;
  leadsError?: string | null;
  onReloadLeads?: () => void;
  onSelectLead: (lead: AppointmentLeadOption) => void;
};

export function AppointmentLeadSelector({
  appointmentLeadOptions,
  appointmentPropertyOptions,
  selectedLeadId,
  isLeadsLoading,
  leadsError,
  onReloadLeads,
  onSelectLead,
}: AppointmentLeadSelectorProps) {
  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.appointmentModalContent}
    >
      {isLeadsLoading ? (
        <Text style={styles.calendarSettingsEmpty}>Cargando leads...</Text>
      ) : leadsError ? (
        <Pressable accessibilityRole="button" onPress={onReloadLeads}>
          <Text accessibilityRole="alert" style={styles.calendarSettingsEmpty}>
            {leadsError} Reintentar
          </Text>
        </Pressable>
      ) : appointmentLeadOptions.length === 0 ? (
        <Text style={styles.calendarSettingsEmpty}>
          No hay leads activos disponibles.
        </Text>
      ) : (
        <View style={styles.appointmentSelectionList}>
          {appointmentLeadOptions.map((lead) => {
            const isSelected = selectedLeadId === lead.id;
            const propertyName = getPropertyDisplayName(
              appointmentPropertyOptions.find(
                (property) => property.id === lead.property?.id,
              ),
            );

            return (
              <TouchableOpacity
                key={lead.id}
                style={[
                  styles.appointmentSelectionRow,
                  isSelected && styles.appointmentSelectionRowActive,
                ]}
                onPress={() => onSelectLead(lead)}
                activeOpacity={0.85}
              >
                <View style={styles.appointmentSelectionRowCopy}>
                  <Text
                    style={[
                      styles.appointmentSelectionRowTitle,
                      isSelected &&
                        styles.appointmentSelectionRowTitleActive,
                    ]}
                    numberOfLines={1}
                  >
                    {lead.name}
                  </Text>
                  <Text
                    style={[
                      styles.appointmentSelectionRowMeta,
                      isSelected &&
                        styles.appointmentSelectionRowMetaActive,
                    ]}
                    numberOfLines={2}
                  >
                    {propertyName || lead.phone || lead.status}
                  </Text>
                </View>
                <ChevronRight
                  size={17}
                  color={isSelected ? "#ffffff" : "#3d5a40"}
                />
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
}
