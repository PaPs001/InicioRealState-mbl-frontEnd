import { View, Text, Pressable, Image } from "react-native";
import { icons } from "@/assets";
import { styles } from "./styles/PropertyLsitCard.styles";
import { memo } from "react";
import type { ReactNode } from "react";
import { Home, SolarPanel } from "lucide-react-native";
import type { PropertyCard2 } from "../../types/Property/property.model";
import {
  fontScale as appFontScale,
  textSize,
  platformLineHeight,
} from "@/theme/typography";
import { formatText } from "@/modules/users/properties/utils/property-catalog";
import { propertyStatusConfig } from "../../constants/propertyConstants";
import { propertieStatusColors } from "@/theme";

export const PropertyCard = memo(function PropertyCard({
  property,
  isSelected,
  isSelecting,
  onToggleSelection,
  onPress,
}: {
  property: PropertyCard2;
  isSelected: boolean;
  isSelecting: boolean;
  onToggleSelection: (propertyId: string) => void;
  onPress?: (propertyId: string) => void;
}) {
  const shouldShowPropertyDetails = !property.isAland;
  const amenities = property.amenities?.slice(0, 3);
  const hasOne = property.amenities?.length === 1;
  const status = property.statusProperty?.trim().toLowerCase();

  const statusConfig =
    status === "apartada" || status === "disponible"
      ? propertyStatusConfig[status]
      : undefined;

  return (
    <Pressable
      style={[styles.propertyCard, isSelected && styles.propertyCardSelected]}
      onPress={() =>
        isSelecting ? onToggleSelection(property.id) : onPress?.(property.id)
      }
    >
      <View style={styles.imageWrap}>
        {property.propertyImage ? (
          <Image
            source={{ uri: property.propertyImage }}
            style={styles.propertyImage}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Home size={50} color="#d2bd7f" />
          </View>
        )}
        <View
          style={{
            position: "absolute",
            top: 7,
            left: 5,
            gap: 3,
          }}
        >
          {property.zone ? (
            <View style={styles.locationPill}>
              <icons.Place />
              <Text style={styles.locationPillText} numberOfLines={1}>
                {property.zone}
              </Text>
            </View>
          ) : null}
          {property.hasSolarPanel ? (
            <View style={styles.SolarPanelPill}>
              <SolarPanel width={13} height={13} stroke={"#626262"} />
              <Text style={styles.locationPillText}>Paneles Solares</Text>
            </View>
          ) : null}
        </View>
        <View
          style={[
            styles.availablePill,
            !statusConfig?.showFrontCard && {
              backgroundColor: propertieStatusColors.reserved,
            },
          ]}
        >
          <Text style={styles.availablePillText}>
            {property.statusProperty}
          </Text>
        </View>
        {isSelecting ? (
          <View
            style={[
              styles.selectionPill,
              isSelected && styles.selectionPillActive,
            ]}
          >
            <Text
              style={[
                styles.selectionPillText,
                isSelected && styles.selectionPillTextActive,
              ]}
            >
              {isSelected ? "Seleccionada" : "Seleccionar"}
            </Text>
          </View>
        ) : null}
      </View>

      <View style={styles.propertyInfo}>
        <Text style={styles.propertyTitle} numberOfLines={1}>
          {property.title}
        </Text>
        {property.development ? (
          <Text style={styles.propertyCode} numberOfLines={1}>
            {property.development}
          </Text>
        ) : null}
        <View style={styles.priceRow}>
          <Text style={styles.price}>{property.price || property.price} </Text>
        </View>
        {shouldShowPropertyDetails ? (
          <>
            <View style={styles.featuresRow}>
              {property.bedrooms ? (
                <>
                  <Feature
                    icon={<icons.Bed />}
                    value={property.bedrooms}
                    label="Recamaras"
                  />
                </>
              ) : null}
              {property.bathrooms ? (
                <>
                  <View style={styles.featureDivider} />
                  <Feature
                    icon={<icons.Bathroom />}
                    value={property.bathrooms}
                    label="Baños"
                  />
                </>
              ) : null}
              {property.parkings ? (
                <>
                  <View style={styles.featureDivider} />
                  <Feature
                    icon={<icons.Car />}
                    value={property.parkings}
                    label="Estac."
                  />
                </>
              ) : null}
            </View>
          </>
        ) : null}
        {amenities?.length ? (
          <View
            style={[
              {
                height: 50,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                borderBottomWidth: 0.5,
                borderBottomColor: "#d8d0c5",
                paddingHorizontal: 3,
              },
              hasOne && {
                justifyContent: "center",
              },
            ]}
          >
            {amenities?.map((amenitie) => {
              const AmenityIcon = amenitie.icons;

              return (
                <View
                  style={[
                    hasOne && {
                      width: "100%",
                      flex: 1,
                    },
                    {
                      width: "30%",
                      minWidth: 0,
                      alignItems: "center",
                      flexDirection: "column",
                      gap: 5,
                    },
                  ]}
                >
                  {AmenityIcon ? (
                    <AmenityIcon
                      width={12}
                      height={12}
                      style={{
                        transform: [
                          {
                            scale: 1.5,
                          },
                        ],
                      }}
                    />
                  ) : (
                    <icons.ArmChairSe
                      width={12}
                      height={12}
                      style={{
                        transform: [
                          {
                            scale: 1.5,
                          },
                        ],
                      }}
                    />
                  )}
                  <Text
                    style={{
                      color: "#929594",
                      fontSize: appFontScale[6],
                      lineHeight: platformLineHeight(8),
                      textAlign: "center",
                      fontWeight: "bold",
                    }}
                    key={amenitie.name}
                    adjustsFontSizeToFit
                    numberOfLines={2}
                  >
                    {formatText(amenitie.name)}
                  </Text>
                </View>
              );
            })}
          </View>
        ) : null}
        <View style={[styles.amenitiesSpace]}>
          {property.propertyType ? (
            <>
              <View style={styles.viewBlock}>
                <icons.Fluid />
                <Text
                  //adjustsFontSizeToFit={Boolean(!property.statusAmenitie)}
                  style={styles.viewText}
                  adjustsFontSizeToFit
                  numberOfLines={1}
                >
                  {property.propertyType}
                </Text>
              </View>
            </>
          ) : null}
          {property.statusAmenitie && shouldShowPropertyDetails ? (
            <View style={styles.furnishedBlock}>
              <icons.FullyFurnished />
              {property.statusAmenitie ? (
                <Text
                  //adjustsFontSizeToFit={Boolean(!property.propertyView)}
                  style={styles.amenitieText}
                >
                  {property.statusAmenitie}
                </Text>
              ) : null}
            </View>
          ) : null}
        </View>
        <View style={styles.cardFooter}>
          <Text style={styles.detailLink}>Ver detalles </Text>
        </View>
      </View>
    </Pressable>
  );
});

function Feature({
  icon,
  value,
  label,
}: {
  icon: ReactNode;
  value: number | undefined;
  label: string;
}) {
  return (
    <View style={styles.feature}>
      <View style={styles.featureValueRow}>
        {icon}
        <Text
          style={styles.featureValue}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.72}
        >
          {value}
        </Text>
      </View>
      <Text style={styles.featureLabel}>{label}</Text>
    </View>
  );
}
