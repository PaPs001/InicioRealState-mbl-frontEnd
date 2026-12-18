import { FlatList, Text, TouchableOpacity, View } from "react-native";
import { ChevronRight } from "lucide-react-native";
import type { DatePropertyCard } from "@/modules/users/properties/types/property";
import { getPropertyDisplayName } from "../../utils/dashboard-formatters";
import { styles } from "../styles/appointmentCreateModal.style";

type AppointmentPropertySelectorProps = {
  appointmentPropertyOptions: DatePropertyCard[];
  selectedPropertyId?: string | null;
  isCatalogLoading: boolean;
  propertiesError?: string | null;
  onSelectProperty: (property: DatePropertyCard) => void;
};

export function AppointmentPropertySelector({
  appointmentPropertyOptions,
  selectedPropertyId,
  isCatalogLoading,
  propertiesError,
  onSelectProperty,
}: AppointmentPropertySelectorProps) {
  return (
    <FlatList
      data={isCatalogLoading ? [] : appointmentPropertyOptions}
      keyExtractor={(property) =>
        property.id || getPropertyDisplayName(property)
      }
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.appointmentModalContent}
      ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
      ListEmptyComponent={
        <Text style={styles.calendarSettingsEmpty}>
          {isCatalogLoading
            ? "Cargando propiedades..."
            : propertiesError || "No hay propiedades disponibles."}
        </Text>
      }
      renderItem={({ item: property }) => {
        const propertyId = property.id;
        const isSelected = selectedPropertyId === propertyId;

        return (
          <TouchableOpacity
            style={[
              styles.appointmentSelectionRow,
              isSelected && styles.appointmentSelectionRowActive,
            ]}
            onPress={() => onSelectProperty(property)}
            activeOpacity={0.85}
          >
            <View style={styles.appointmentSelectionRowCopy}>
              <Text
                style={[
                  styles.appointmentSelectionRowTitle,
                  isSelected && styles.appointmentSelectionRowTitleActive,
                ]}
                numberOfLines={1}
              >
                {getPropertyDisplayName(property)}
              </Text>
              <Text
                style={[
                  styles.appointmentSelectionRowMeta,
                  isSelected && styles.appointmentSelectionRowMetaActive,
                ]}
                numberOfLines={2}
              >
                {property.address}
              </Text>
            </View>
            <ChevronRight
              size={17}
              color={isSelected ? "#ffffff" : "#3d5a40"}
            />
          </TouchableOpacity>
        );
      }}
    />
  );
}
