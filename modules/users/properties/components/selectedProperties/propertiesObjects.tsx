import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { Ruler, Scaling } from "lucide-react-native";
import { icons } from "@/assets";
import { textColor } from "@/theme";
import { styles } from "./styles/PropertiesObjects.styles";

export type PropertiesObjectsProps = {
  isALand?: boolean | null;
  rooms?: number | null;
  parkings?: number | null;
  baths?: number | null;
  flex?: number | null;
  balcony?: number | null;
  area?: string | number | null;
  dimensions?: string | null;
};

const hasCount = (value: number | null | undefined): value is number =>
  typeof value === "number" && Number.isFinite(value) && value > 0;

export function PropertiesObjects({
  isALand = false,
  rooms,
  parkings,
  baths,
  flex,
  balcony,
  area,
  dimensions,
}: PropertiesObjectsProps) {
  const hasArea =
    typeof area === "number"
      ? Number.isFinite(area) && area > 0
      : typeof area === "string" && area.trim().length > 0;
  const measurements = (dimensions ?? "")
    .split(/\s*[x×]\s*/i)
    .map((measurement) => measurement.trim().replace(/\s*m\s*$/i, ""))
    .filter(Boolean);
  const dimensionRows: string[] = [];
  for (let index = 0; index < measurements.length; index += 2) {
    dimensionRows.push(measurements.slice(index, index + 2).join(" / "));
  }
  const metrics = [
    {
      key: "rooms",
      value: rooms,
      label: "Recámaras",
      icon: <icons.Bed width={25} height={25} />,
    },
    {
      key: "flex",
      value: flex,
      label: "Flex",
      icon: <icons.Bed width={25} height={25} />,
    },
    {
      key: "balcony",
      value: balcony,
      label: "Balcón",
      icon: <icons.Balcony width={25} height={25} strokeWidth={2} />,
    },
    {
      key: "baths",
      value: baths,
      label: "Baños",
      icon: <icons.Bathroom width={25} height={25} />,
    },
    {
      key: "parkings",
      value: parkings,
      label: "Parkings",
      icon: <icons.Car width={25} height={25} />,
    },
  ].filter((metric) => hasCount(metric.value));

  if (isALand ? !hasArea && !dimensionRows.length : !metrics.length && !hasArea)
    return null;

  return (
    <View style={styles.shadowsContainer}>
      <View
        style={[
          styles.propertyFeaturesContainer,
          isALand && styles.landFeaturesContainer,
        ]}
      >
        {isALand ? (
          <>
            {hasArea ? (
              <View style={styles.landMetricContainer}>
                <View style={styles.landMetricHead}>
                  <Scaling size={28} color={textColor.accentGolden} />
                  <Text
                    adjustsFontSizeToFit
                    numberOfLines={1}
                    style={styles.landAreaValue}
                  >
                    {area}
                  </Text>
                </View>
                <Text
                  adjustsFontSizeToFit
                  numberOfLines={1}
                  style={styles.landMetricLabel}
                >
                  Superficie del terreno
                </Text>
              </View>
            ) : null}
            {hasArea && dimensionRows.length > 0 ? (
              <View style={styles.landMetricDivider} />
            ) : null}
            {dimensionRows.length > 0 ? (
              <View style={styles.landMetricContainer}>
                <View style={styles.landMetricHead}>
                  <Ruler size={28} color={textColor.accentGolden} />
                  <View style={styles.metricDimensions}>
                    {dimensionRows.map((row, index) => (
                      <Text
                        key={index}
                        adjustsFontSizeToFit
                        numberOfLines={1}
                        style={styles.landDimensionValue}
                      >
                        {row} m
                      </Text>
                    ))}
                  </View>
                </View>
                <Text
                  adjustsFontSizeToFit
                  numberOfLines={1}
                  style={styles.landMetricLabel}
                >
                  Medidas de los {measurements.length} lados
                </Text>
              </View>
            ) : null}
          </>
        ) : (
          <>
            {metrics.map(({ key, ...metric }) => (
              <PropertyMetric key={key} {...metric} />
            ))}
            {/*{hasArea ? (
              <PropertyMetric
                icon={<Scaling size={25} color={textColor.accentGolden} />}
                value={area}
                label="Superficie"
              />
            ) : null}*/}
          </>
        )}
      </View>
    </View>
  );
}

export function PropertyMetric({
  icon,
  value,
  label,
}: {
  icon: ReactNode;
  value: string | number | undefined | null;
  label: string;
}) {
  return (
    <View style={styles.propertyMetricContainer}>
      <View style={styles.propertyMetricHead}>
        {icon}
        <Text
          adjustsFontSizeToFit
          numberOfLines={1}
          style={styles.metricNumber}
        >
          {value}
        </Text>
      </View>
      <Text adjustsFontSizeToFit numberOfLines={1} style={styles.metricText}>
        {label}
      </Text>
    </View>
  );
}
