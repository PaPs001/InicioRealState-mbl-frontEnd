import {
  fontScale as appFontScale,
  textSize,
  platformLineHeight,
} from "@/theme/typography";
import { View, Text, Pressable, StyleSheet, TextInput } from "react-native";
import { generalColors } from "@/theme";
import { usePropertiesScreen } from "../../hooks/usePropertiesScreen";
import { Search, SlidersHorizontal, ChevronDown } from "lucide-react-native";
import { getSortLabel } from "../../hooks/usePropertiesScreen";
import { ExportPdfPanel } from "./PropertyExportPanel";
type PropertiesController = ReturnType<typeof usePropertiesScreen>;

export const PropertyListHeader = ({
  controller,
  canUsePdfExporter,
  enabledFilters,
  showSort = true,
  showSearch = true,
  compact = false,
}: {
  controller: PropertiesController;
  canUsePdfExporter: boolean;
  enabledFilters: boolean;
  showSort?: boolean;
  showSearch?: boolean;
  compact?: boolean;
}) => {
  const {
    listingFilter,
    setListingFilter,
    canvasWidth,
    searchQuery,
    setSearchQuery,
    activeAdvancedFilterCount,
    sortOption,
    setIsFiltersVisible,
    setIsSortVisible,
    operationMode,
  } = controller;

  return (
    <View style={[styles.listCanvas]}>
      {!compact ? (
        <>
          <Text style={styles.title}>Propiedades Disponibles</Text>
          <Text style={styles.subtitle}>
            {listingFilter === "developments"
              ? "Inventario de desarrollos"
              : operationMode === "rent"
                ? "Inventario de renta"
                : operationMode === "sale"
                  ? "Inventario de venta"
                  : "Inventario de renta y venta"}
          </Text>
        </>
      ) : null}
      <View style={styles.headerCanvas}>
        {enabledFilters ? (
          <View
            style={{
              flex: 3,
            }}
          >
            <View style={styles.filterButtonsContainer}>
              <View style={styles.filterChipContainer}>
                <View style={styles.filterChipRow}>
                  {operationMode !== "sale" && (
                    <FilterChip
                      label="Renta"
                      active={listingFilter === "rent"}
                      activeColor={generalColors.rentColor}
                      onPress={() => setListingFilter("rent")}
                    />
                  )}
                  {operationMode !== "rent" && (
                    <FilterChip
                      label="Venta"
                      active={listingFilter === "sale"}
                      activeColor={generalColors.saleColor}
                      onPress={() => setListingFilter("sale")}
                    />
                  )}
                </View>
                <View style={styles.filterChipRow}>
                  <FilterChip
                    label="Desarrollos"
                    active={listingFilter === "developments"}
                    activeColor={generalColors.development}
                    onPress={() => setListingFilter("developments")}
                  />
                </View>
              </View>

              {showSearch ? (
                <View style={styles.textInputContainer}>
                  <Search />
                  <TextInput
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    placeholder={
                      listingFilter === "developments"
                        ? "Buscar desarrollo o ubicación"
                        : "Buscar por zona, nombre o ID"
                    }
                    placeholderTextColor={"#717171"}
                    style={styles.searchInput}
                  />
                </View>
              ) : null}

              {listingFilter !== "developments" && (
                <View style={styles.controlRow}>
                  <Pressable
                    style={styles.controlButton}
                    onPress={() => setIsFiltersVisible(true)}
                  >
                    <SlidersHorizontal size={13} color={"#0c6740"} />
                    <Text style={styles.toggleText}>Filtros</Text>
                    {activeAdvancedFilterCount > 0 ? (
                      <View style={styles.filterBadge}>
                        <Text style={styles.filterBadgeText}>
                          {activeAdvancedFilterCount}
                        </Text>
                      </View>
                    ) : null}
                  </Pressable>
                  {showSort ? (
                    <Pressable
                      style={styles.controlButton}
                      onPress={() => setIsSortVisible(true)}
                    >
                      <Text style={styles.toggleText}>
                        {getSortLabel(sortOption)}
                      </Text>
                      <ChevronDown size={15} color={"#0c6740"} />
                    </Pressable>
                  ) : null}
                </View>
              )}
            </View>
          </View>
        ) : null}
        {canUsePdfExporter ? (
          <View
            style={{
              flex: 1.5,
              //backgroundColor: 'yellow'
            }}
          >
            <ExportPdfPanel controller={controller} />
          </View>
        ) : null}
      </View>
    </View>
  );
};

function FilterChip({
  label,
  active,
  activeColor,
  onPress,
}: {
  label: string;
  active: boolean;
  activeColor?: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={[
        styles.filterChip,
        active && styles.filterChipActive,
        active && activeColor ? { backgroundColor: activeColor } : null,
      ]}
      onPress={onPress}
    >
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        style={[styles.filterChipText, active && styles.filterChipTextActive]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  listCanvas: {
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    //backgroundColor: '#744b4b',
  },
  headerCanvas: {
    flexDirection: "row",
    gap: 7,
    width: "100%",
    alignItems: "flex-start",
    justifyContent: "center",
    paddingVertical: 10,
  },
  title: {
    color: "#3D5A40",
    fontSize: appFontScale[23],
    lineHeight: platformLineHeight(25),
    fontWeight: "500",
  },
  subtitle: {
    color: "#afafaf",
    fontSize: textSize.subtitle,
  },
  filterButtonsContainer: {
    gap: 11,
  },
  filterChipContainer: {
    borderRadius: 12,
    backgroundColor: "#fff",
    borderWidth: 0.5,
    borderColor: "#969696",
    alignItems: "stretch",
    padding: 4,
    gap: 5,
  },
  filterChipRow: {
    flexDirection: "row",
    gap: 5,
  },
  textInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    width: "100%",
    height: 43,
    borderRadius: 9.5,
    borderColor: "#969696",
    borderWidth: 1,
    backgroundColor: "#FEFEFE",
    gap: 8,
  },
  searchInput: {
    flex: 1,
    minWidth: 0,
    color: "#19191f",
    fontSize: textSize.caption,
    padding: 0,
  },

  controlRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  controlButton: {
    flex: 1,
    minWidth: 0,
    height: 36,
    borderRadius: 9.5,
    backgroundColor: "#FEFEFE",
    borderColor: "#969696",
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 8,
  },
  toggleText: {
    flexShrink: 1,
    color: "#0c6740",
    fontSize: textSize.label,
    textAlign: "center",
  },
  filterBadge: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#0c6740",
    alignItems: "center",
    justifyContent: "center",
  },
  filterBadgeText: {
    color: "#ffffff",
    fontSize: textSize.tiny,
    lineHeight: platformLineHeight(10),
  },
  //// filterChip

  filterChip: {
    flex: 1,
    minWidth: 0,
    height: 30,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  filterChipActive: {
    backgroundColor: "#0c6740",
  },
  filterChipText: {
    color: "#0c6740",
    fontSize: textSize.caption,
    fontWeight: "600",
  },
  filterChipTextActive: {
    color: "#ffffff",
  },
});
