import { platformLineHeight, textSize } from '@/theme/typography'
import { generalColors, textColor } from "@/theme";
import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: generalColors.background,
  },
  scrollView:{
    flex: 1
  },
  container: {
    paddingHorizontal: 20,
    paddingTop: 5,
    paddingBottom: 110,
    gap: 10,
  },
  headerContainer: {
  },
  headerTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
  },
  headerTitleContainerStacked: {
    flexDirection: "column",
    alignItems: "flex-start",
  },
  typeContainer: {
    flexShrink: 0,
    paddingVertical: 4,
    paddingHorizontal: 6,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FAE8E8",
    borderRadius: 12,
  },
  ubicationContainer: {
    flexDirection: "row",
    gap: 7,
    alignItems: "center",
  },
  roulleteContainer: {
    gap: 10,
  },
  imagesRoulleteContainer: {
    gap: 10,
    flexDirection: "row",
    paddingHorizontal: 15,
  },
  principalImage: {
    width: "100%",
    aspectRatio: 16 / 9,
    borderRadius: 12,
  },
  imagesHouseContainer: {
    width: 100,
    alignItems: "center",
    gap: 5,
  },
  imageRoullete: {
    width: "100%",
    height: 90,
    borderRadius: 12,
  },

  modelStatsContainer: {
    flexDirection: "row",
    alignItems: "stretch",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: generalColors.borderSoft,
    paddingVertical: 18,
    width: "100%",
    overflow: "hidden",
  },
  contentBlock: {
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
    flex: 1,
    minWidth: 0,
  },
  contentDivider: {
    borderRightWidth: 1,
    borderColor: generalColors.borderSoft,
  },
  addedContainer: {
    gap: 7,
    width: '100%'
  },
  addedAmenitiesContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    columnGap: 12,
    rowGap: 8,
    width: '100%',
    alignItems: 'flex-start'
  },
  amenitieObject: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    maxWidth: "100%"
  },
  principalRenderContainer:{
    gap: 8
  },
  rendersContainer: {
    flexGrow: 1,
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'stretch',
    gap: 8,
  },
  renderBlock: {
    flexGrow: 0,
    flexShrink: 0,
    gap: 5,
    borderRadius: 15,
    borderWidth: .5,
    borderColor: generalColors.borderSoft,
    overflow: 'hidden'
  },
  renderImage: {
    width: '100%',
    aspectRatio: 2,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  },
  renderTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 7,
    paddingBottom: 10,
    paddingTop: 3,
    gap: 7,
    overflow: 'hidden',

  },
  buttonsContainer: {
    position: "absolute",
    left: 20,
    right: 20,
    bottom: 16,
    zIndex: 10,
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    overflow: 'hidden',
    backgroundColor: '#fdfbf98e',
    borderRadius: 12,
  },
  availabilityButton: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'red',
    paddingVertical: 12,
    paddingHorizontal: 10,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: generalColors.white
  },
  dateButton: {
    flex: 1,
    borderRadius: 12,
    backgroundColor: 'red',
    paddingVertical: 12,
    paddingHorizontal: 10,
    justifyContent: 'center',
    alignItems: 'center'
  },

  //&&&&/// textos

  titleText: {
    fontSize: 30,
    lineHeight: platformLineHeight(35),
    flexShrink: 1,
    minWidth: 0,
  },
  titleTextStacked: {
    width: "100%",
    flexGrow: 0,
    flexShrink: 0,
    flexBasis: "auto",
  },
  typeText: {
    fontSize: textSize.label,
    fontWeight: 'bold',
  },
  ubicationText: {
    fontSize: textSize.bodySmall,
    flexGrow: 1,
  },
  titleImageText: {
    fontSize: textSize.body - 2,
    lineHeight: platformLineHeight(18),
    textAlign: "center",
  },
  contentText: {
    fontSize: textSize.caption,
    textAlign: "center",
  },
  contentNumberText: {
    fontSize: textSize.titleSmall,
    textAlign: "center",
  },
  sectionTitle: {
    fontSize: textSize.titleSmall,
    color: generalColors.development,
  },
  descriptionTitle: {
    fontSize: textSize.bodyLarge,
    color: generalColors.development,
  },
  descriptionText: {
    fontSize: textSize.body - 1,
    lineHeight: platformLineHeight(17),
    color: "#595a59",
    flexShrink: 1,
  },
  descriptionAction: {
    alignSelf: 'flex-start',
    minHeight: 44,
    justifyContent: 'center',
  },
  descriptionActionText: {
    fontSize: textSize.body,
    fontWeight: '600',
    color: generalColors.development,
    textDecorationLine: 'underline',
  },
  amenitieObjectText: {
    fontSize: textSize.captionSmall + 3,
    flexShrink: 1,
  },
  renderTitle: {
    fontSize: textSize.body,
    lineHeight: platformLineHeight(18),
  },
  renderText: {
    fontSize: textSize.caption,
    color: textColor.softText
  },
  availabilityTextButton: {
    fontSize: textSize.bodySmall,
    color: 'red',

  },
  dateTextButton: {
    fontSize: textSize.bodySmall,
    color: generalColors.white
  },
});
