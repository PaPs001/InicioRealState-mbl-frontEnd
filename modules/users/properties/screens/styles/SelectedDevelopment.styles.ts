import { platformLineHeight, textSize } from '@/theme/typography'
import { generalColors } from "@/theme";
import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: generalColors.background,
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    gap: 20,
  },
  optionsContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  rightOptionsContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
  },
  developmentContainer: {
    gap: 10,
  },
  locationSection: {
    gap: 8,
    marginBottom: 20,
  },
  locationMapContainer: {
    width: "100%",
    height: 300,
    borderRadius: 17,
    overflow: "hidden",
  },
  headerContainer: {},
  ubicationContainer: {
    flexDirection: "row",
    alignItems: "center",
    minWidth: 0,
    gap: 5,
  },
  firstSectionContainer: {
    flexDirection: "row",
    alignItems: "stretch",
    height: 190,
    gap: 12,
    overflow: "hidden",
  },
  firstSectionInformation: {
    flex: 1,
    minWidth: 0,
    gap: 5,
  },
  descriptionContainer: {
    flex: 1,
    minWidth: 0,
    gap: 5,
  },
  descriptionPreview: {
    flex: 1,
    overflow: 'hidden',
  },
  descriptionMeasurement: {
    position: 'absolute',
    left: 0,
    right: 0,
    opacity: 0,
  },
  descriptionAction: {
    height: 28,
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  descriptionActionText: {
    fontSize: textSize.body,
    fontWeight: '600',
    color: generalColors.development,
    textDecorationLine: 'underline',
  },
  imageContainer: {
    flex: 1,
    minWidth: 0,
    height: "100%",
    borderRadius: 12,
    overflow: "hidden",
  },
  image: {
    ...StyleSheet.absoluteFill,
    borderRadius: 12,
  },
  secondSectionContainer: {
    gap: 5,
  },
  galleryContainer: {
    gap: 10,
    flexDirection: "row",
  },
  galleryBlock: {
    width: 115,
    gap: 6,
    alignItems: "center",
  },
  galleryImage: {
    width: "100%",
    height: 100,
    borderRadius: 12,
  },
  galleryTextContainer: {
    paddingHorizontal: 2,
  },
  thirdSection: {
    gap: 5,
  },
  modelsContainer: {
    flexDirection: "row",
    alignItems: "stretch",
    justifyContent: "center",
  },
  modelPressable: {
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    backgroundColor: "#F6F6F7",
    borderRadius: 12,
    paddingVertical: 7,
    paddingHorizontal: 5,
    width: 150,
    borderWidth: 0.5,
    borderColor: "#E5E5E8",
  },
  modelInformationBlock: {
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: "#E5E5E8",
    overflow: "hidden",
    paddingHorizontal: 7,
    paddingVertical: 7,
  },
  insideBlock: {
    flexDirection: "row",
    gap: 7,
  },
  modelImage: {
    height: "100%",
    flex: 1.1,
  },
  informationContainer: {
    flex: 2,
    gap: 6,
  },
  headerModelBlock: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: 'wrap',
    gap: 10,
  },
  typeContainer:{
    paddingVertical: 2,
    paddingHorizontal: 7,
    borderRadius: 12,
    backgroundColor: "#FAE8E8",
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentContainer:{
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    justifyContent: 'center',
  },
  contentBlock: {
    justifyContent: 'center',
    alignItems: 'center',
    gap: 2,
  },
  addedContainer:{
    gap: 7
  },
  addedAmenitiesContainer:{
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12, 
  },
  amenitieObject:{
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,

  },



  fourthSection:{
    gap: 5, 
  },
  amenitiesViewport: {
    overflow: 'hidden',
    width: '100%',
  },
  amenitiesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  amenitiesAction: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  amenitiesModalList: {
    gap: 12,
  },
  amenitiesModalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
  },
  amenitiesModalText: {
    flex: 1,
  },
  amenitiesContainer:{
    flexShrink: 0,
    paddingHorizontal: 8,
    paddingVertical: 2,
    gap: 5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',

  },
  amenitieBlock:{
    flexShrink: 0,
    width: 90,
    height: 50,
    paddingVertical: 7,
    paddingHorizontal: 7,
    borderRadius: 12,
    borderWidth: .5,
    borderColor: "#E5E5E8",
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,

  },


  //// textos
  titleDevelopment: {
    fontSize: 32,
    lineHeight: platformLineHeight(30),
    color: generalColors.black,
    flexShrink: 1,
  },
  titleSections: {
    fontSize: textSize.bodyLarge,
    color: generalColors.development,
  },
  ubicationText: {
    flex: 1,
    minWidth: 0,
    fontSize: textSize.bodySmall,
  },
  descriptionText: {
    fontSize: textSize.bodySmall,
    lineHeight: platformLineHeight(14),
    textAlign: "left",
    fontWeight: "600"
  },
  sectionTitle: {
    fontSize: textSize.bodyLarge + 2,
    color: generalColors.development,
  },
  galleryText: {
    fontSize: textSize.bodySmall,
    lineHeight: platformLineHeight(18),
    fontWeight: "700"
  },
  nameModelText: {
    fontSize: textSize.bodySmall - 1,
    fontWeight: 'bold',
  },
  priceModelText: {
    fontSize: textSize.body - 4,
  },
  typeText:{
    fontSize: textSize.label -2 ,
    fontWeight: 'bold',
  },
  amenitieText:{
    fontSize: textSize.captionSmall,
    textAlign: 'center',
  },
  contentText:{
    fontSize: textSize.caption - 2,
  },
  contentNumberText:{
    fontSize: textSize.titleSmall - 5
  },
  addedText:{
    fontSize: textSize.bodyLarge,
    color: generalColors.development,
  },
  amenitieObjectText:{
    fontSize: textSize.captionSmall + 1.3
  },
});
