import { textSize, platformLineHeight } from "@/theme/typography";
import { generalColors, textColor, userColors } from "@/theme";
import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  downloadImageButton: {
    backgroundColor: generalColors.greenTitle,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  downloadImageButtonDisabled: {
    opacity: 0.6,
  },
  downloadImageButtonText: {
    color: generalColors.white,
    fontSize: textSize.body,
    fontWeight: "600",
  },
  downloadImageError: {
    color: generalColors.error,
    fontSize: textSize.body,
  },
  downloadImageResult: {
    gap: 8,
  },
  downloadProgressTrack: {
    height: 6,
    backgroundColor: "#dce4db",
    borderRadius: 3,
    overflow: "hidden",
  },
  downloadProgressFill: {
    height: "100%",
    backgroundColor: generalColors.greenTitle,
  },
  downloadImageResultText: {
    color: generalColors.textMuted,
    fontSize: textSize.body,
  },
  downloadImagePreviewText: {
    color: generalColors.greenTitle,
    fontSize: textSize.body,
    fontWeight: "600",
    textDecorationLine: "underline",
    paddingVertical: 8,
  },
  propertyStateContainer: {
    flex: 1,
    backgroundColor: generalColors.background,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    gap: 24,
  },
  propertyStateBackButton: {
    backgroundColor: generalColors.greenTitle,
    paddingVertical: 12,
    paddingHorizontal: 28,
    borderRadius: 12,
  },
  propertyStateBackText: {
    color: generalColors.white,
    fontSize: textSize.subtitle,
    fontWeight: "600",
  },
  propertyStateContent: {
    alignItems: "center",
    gap: 12,
    width: "100%",
    maxWidth: 400,
  },
  propertyStateTitle: {
    fontSize: textSize.title,
    fontWeight: "600",
    color: generalColors.title,
    textAlign: "center",
  },
  propertyStateMessage: {
    fontSize: textSize.body,
    lineHeight: platformLineHeight(21),
    color: generalColors.textMuted,
    textAlign: "center",
  },
  propertyStateCode: {
    fontSize: textSize.body,
    fontWeight: "600",
    color: generalColors.error,
    textAlign: "center",
  },
  safeArea: {
    flex: 1,
    backgroundColor: generalColors.background,
  },
  container: {
    paddingHorizontal: 20,
    paddingTop: 5,
    gap: 10,
  },
  propertyListContent: {
    paddingBottom: 105,
  },
  listSection: {
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  operationContainer: {
    flexDirection: "row",
    gap: 2,
    alignContent: "center",
    alignItems: "center",
  },
  operationIcon: {
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: 3,
  },
  operationText: {
    fontSize: textSize.caption,
    color: textColor.titleGreen
    //color: textColor.softText,
  },
  propertyTitle: {
    fontSize: 27,
    flexShrink: 1,
    lineHeight: platformLineHeight(35),
  },
  propertyInformation: {
    gap: 6,
  },
  propertyAddressView: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingRight: 5,
  },
  propertyAddress: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    alignSelf: "center"
  },
  addressText: {
    flex: 1,
    fontSize: textSize.bodySmall,
    color: textColor.softText,
    textAlign: 'center'
  },
  propertyView: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingVertical: 6,
    paddingHorizontal: 9,
    borderRadius: 12,
    backgroundColor: "#6bdfff7a",
    flexShrink: 0,
  },
  viewText: {
    fontSize: textSize.tiny,
    fontWeight: "500",
  },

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
  developmentSummaryContainer: {
    flexDirection: "row",
    gap: 5,
    minHeight: 50,
  },
  developmentCardShadow: {
    flex: 2,
    minWidth: 0,
    borderWidth: 0,
    borderRadius: 14,
    backgroundColor: "#FDFBF9",
  },
  developmentCard: {
    flex: 1,
    flexDirection: "row",
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 0.6,
    borderColor: "#00000052",
    backgroundColor: "#FDFBF9",
  },
  developmentImageContainer: {
    flex: 1.4,
    minWidth: 0,
    overflow: "hidden",
  },
  developmentImage: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  developmentTextContainer: {
    flex: 2,
    minWidth: 0,
    paddingHorizontal: 8,
    paddingVertical: 10,
    gap: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  developmentName: {
    fontSize: textSize.bodySmall,
    fontWeight: "bold",
    color: textColor.titleGreen,
    textAlign: "center",
  },
  developmentLabel: {
    fontSize: 11,
    color: textColor.softText,
    textAlign: "center",
    fontWeight: 'bold'
  },
  developmentBadgesContainer: {
    gap: 6,
    flexShrink: 1,
  },
  developmentBadge: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
    borderRadius: 8,
    overflow: "hidden",
    borderWidth: 0.6,
    borderColor: "#00000052",
    backgroundColor: "#FDFBF9",
    paddingHorizontal: 5,
  },
  badgeText:{
    fontSize: 11,
    fontWeight: 'bold',
    color: textColor.titleGreen
  },
  extrasTtitleContainer: {
    justifyContent: "center",
    alignItems: "center",
    flex: 1,
  },

  extrasTitle: {
    fontSize: textSize.body,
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
  moreFeaturesContainer: {
    flexShrink: 1,
    minWidth: 0,
    maxWidth: "100%",
    flexDirection: "row",
    gap: 5,
    alignItems: "center",
    justifyContent: "center",
  },
  moreFeaturesText: {
    flexShrink: 1,
    fontSize: textSize.caption,
  },

  detailsContainer: {
    gap: 5,
    borderBottomWidth: 0.7,
    borderColor: "#0505051f",
  },
  detailsTitle: {
    fontSize: textSize.bodyLarge,
    color: userColors.adviser.primary,
  },
  detailsInformation: {
    fontSize: textSize.body,
    color: textColor.softText,
    flexShrink: 1,
    lineHeight: platformLineHeight(15),
  },
  descriptionAction: {
    alignSelf: "flex-end",
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 8,
  },
  descriptionActionText: {
    color: userColors.adviser.primary,
    fontSize: textSize.body,
    fontWeight: "600",
    textDecorationLine: "underline",
  },
  descriptionModalText: {
    lineHeight: platformLineHeight(22),
  },
  sectionContainer: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: textSize.titleSmall,
    color: userColors.adviser.primary,
  },
  priceSection: {
    backgroundColor: "#fffffff6",
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    overflow: "hidden",

    position: "absolute",
    left: 22,
    right: 22,
    bottom: 16,
    zIndex: 10,

    paddingVertical: 17,
    paddingHorizontal: 18,
    boxShadow: "0px 5px 10px rgba(0, 0, 0, 0.42)",
  },

  mapPrincipalContainer: {
    flexDirection: "column",
    gap: 14,
    alignItems: "center",
  },
  mapTextAdviseContainer: {
    flexDirection: "row",
    gap: 5,
    alignItems: "center",
  },
  mapText: {
    fontSize: textSize.caption,
    color: textColor.softText,
  },

  mapShadowContainer: {
    width: "100%",
    height: 300,
    borderRadius: 17,
    boxShadow: "0px 5px 10px rgba(0, 0, 0, 0.42)",
  },

  mapContainer: {
    flex: 1,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: "#ecebeb",
    overflow: "hidden",
  },

  map: {
    width: "100%",
    height: "100%",
  },

  markerContainer: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    paddingBottom: 10,
  },
  circle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 3,
    borderColor: "#FFFFFF",
    overflow: "hidden",
    zIndex: 2,
    elevation: 2,
    backgroundColor: userColors.adviser.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  image: {
    width: 52,
    height: 52,
  },
  triangle: {
    width: 0,
    height: 0,
    borderLeftWidth: 11,
    borderRightWidth: 11,
    borderTopWidth: 16,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderTopColor: "#fdfdfd",
    marginTop: -3,
  },
});
