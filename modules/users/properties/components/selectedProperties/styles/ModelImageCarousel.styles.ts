import { StyleSheet } from "react-native";
import { generalColors } from "@/theme";
import { platformLineHeight, textSize } from "@/theme/typography";

export const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  page: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "flex-start",
    paddingHorizontal: 5,
    gap: 10,
  },
  card: {
    width: 100,
    alignItems: "center",
    gap: 5,
  },
  image: {
    width: "100%",
    height: 80,
    borderRadius: 12,
  },
  label: {
    fontSize: textSize.body - 2,
    lineHeight: platformLineHeight(18),
    textAlign: "center",
  },
  pagination: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
  },
  dotButton: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: generalColors.development,
    opacity: 0.3,
  },
  activeDot: {
    opacity: 1,
  },
});
