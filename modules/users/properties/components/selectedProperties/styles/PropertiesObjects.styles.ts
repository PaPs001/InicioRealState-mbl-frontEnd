import { StyleSheet } from "react-native";
import { textSize } from "@/theme/typography";
import { generalColors, textColor, userColors } from "@/theme";

export const styles = StyleSheet.create({
  propertyFeaturesContainer: {
    width: "100%",
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    alignContent: "center",
    backgroundColor: "#FDFBF9",
    borderColor: "#00000055",
    paddingVertical: 12,
    paddingHorizontal: 12,
    columnGap: 15,
    rowGap: 15,
    flexWrap: "wrap",
  },
  landFeaturesContainer: {
    flexWrap: "nowrap",
    alignItems: "stretch",
    columnGap: 10,
  },
  landMetricContainer: {
    flex: 1,
    minWidth: 0,
    justifyContent: "center",
    alignItems: "center",
    gap: 4,
  },
  landMetricHead: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    minHeight: 42,
  },
  landMetricDivider: {
    width: 1,
    backgroundColor: "#00000055",
    marginVertical: 2,
  },
  landAreaValue: {
    flexShrink: 1,
    fontSize: 28,
    fontWeight: "800",
    color: userColors.adviser.primaryDark,
  },
  landDimensionValue: {
    maxWidth: "100%",
    fontSize: 17,
    fontWeight: "800",
    color: userColors.adviser.primaryDark,
  },
  landMetricLabel: {
    maxWidth: "100%",
    fontSize: 12,
    color: generalColors.textDark,
    textAlign: "center",
  },
  shadowsContainer: {
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 1,
    borderWidth: 1,
    borderColor: "#ffffff00",
    borderRadius: 12,
  },
  propertyMetricContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  propertyMetricHead: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    justifyContent: "center",
  },
  metricDimensions: {
    alignItems: "center",
    flexShrink: 1,
    minWidth: 0,
  },
  metricNumber: {
    fontSize: textSize.titleSmall,
    color: userColors.adviser.primaryDark,
  },
  metricText: {
    fontSize: textSize.caption,
    color: textColor.softText,
  },
});
